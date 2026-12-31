/**
 * حساب تخطيط بطاقة الآية (نص عربي + ترجمة اختيارية) بمعزل عن الـ canvas،
 * كي يُختبر منطق الملاءمة والاقتصاص والاتجاه باختبارات وحدة.
 */
export const CARD_W = 1080
export const CARD_H = 1350

export interface CardTranslation {
  text: string
  dir: 'ltr' | 'rtl'
  lang?: string
  label?: string
  author?: string
}

/** دالة قياس عرض النص بخط معيّن (تُطبَّق على canvas في التطبيق) */
export type Measure = (text: string, font: string) => number

export interface FittedText {
  font: string
  fontSize: number
  lineHeight: number
  lines: string[]
  truncated: boolean
}

export interface CardLayout {
  arabic: FittedText
  arabicStartY: number
  dividerY: number | null
  translation: FittedText | null
  translationStartY: number
  attribution: string | null
  attributionY: number
}

/** حدود المساحات (بالبكسل) داخل البطاقة */
export const CARD_METRICS = {
  plain: { top: 300, bottom: CARD_H - 300, maxW: CARD_W - 250 },
  withTranslation: {
    arabicTop: 286,
    arabicBottom: 700,
    dividerY: 723,
    translationTop: 745,
    translationBottom: 986,
    attributionY: 1022,
    maxW: CARD_W - 250,
  },
} as const

const ARABIC_FAMILY = '"Amiri Quran", serif'
const TRANSLATION_LTR_FAMILY = '"Plex Arabic", system-ui, sans-serif'
const TRANSLATION_RTL_FAMILY = '"Plex Arabic", "Amiri", serif'

const arabicFont = (size: number) => `${size}px ${ARABIC_FAMILY}`
const translationFont = (size: number, dir: 'ltr' | 'rtl') =>
  `${size}px ${dir === 'rtl' ? TRANSLATION_RTL_FAMILY : TRANSLATION_LTR_FAMILY}`

/** الحجم الابتدائي لنص الآية بحسب طوله (كما كان قبل إضافة الترجمة) */
export function initialArabicSize(len: number): number {
  return len <= 90 ? 68 : len <= 180 ? 58 : len <= 300 ? 50 : 44
}

/** تقسيم النص إلى أسطر بعرض أقصى (قياس الكلمات) */
function wrap(text: string, maxW: number, width: (s: string) => number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w
    if (!cur || width(cand) <= maxW) cur = cand
    else {
      lines.push(cur)
      cur = w
    }
  }
  if (cur) lines.push(cur)
  return lines
}

/** إضافة علامة الحذف للسطر الأخير مع ضمان عدم تجاوز العرض */
function ellipsize(line: string, maxW: number, width: (s: string) => number): string {
  const withMark = `${line}…`
  if (width(withMark) <= maxW) return withMark
  const words = line.split(' ')
  while (words.length > 1) {
    words.pop()
    const cand = `${words.join(' ')}…`
    if (width(cand) <= maxW) return cand
  }
  return '…'
}

interface FitOpts {
  text: string
  maxW: number
  maxH: number
  initial: number
  min: number
  step: number
  lineFactor: number
  font: (size: number) => string
  measure: Measure
}

/** يصغّر الخط تدريجياً حتى يتسع النص كاملاً، وإلا يقتصّ الأسطر الزائدة بعلامة حذف */
function fitText(o: FitOpts): FittedText {
  for (let size = o.initial; size >= o.min; size -= o.step) {
    const font = o.font(size)
    const lines = wrap(o.text, o.maxW, (s) => o.measure(s, font))
    const lineHeight = size * o.lineFactor
    if (lines.length * lineHeight <= o.maxH) {
      return { font, fontSize: size, lineHeight, lines, truncated: false }
    }
  }

  const font = o.font(o.min)
  const lineHeight = o.min * o.lineFactor
  const lines = wrap(o.text, o.maxW, (s) => o.measure(s, font))
  const maxLines = Math.max(1, Math.floor(o.maxH / lineHeight))
  if (lines.length <= maxLines) {
    return { font, fontSize: o.min, lineHeight, lines, truncated: false }
  }
  const kept = lines.slice(0, maxLines)
  kept[kept.length - 1] = ellipsize(kept[kept.length - 1], o.maxW, (s) => o.measure(s, font))
  return { font, fontSize: o.min, lineHeight, lines: kept, truncated: true }
}

/** سطر العزو: اسم اللغة — المترجم/الجهة */
export function cardAttribution(t: CardTranslation | null | undefined): string | null {
  if (!t) return null
  const label = t.label?.trim() ?? ''
  const author = t.author?.trim() ?? ''
  if (label && author && label !== author) return `${label} — ${author}`
  return label || author || null
}

/**
 * تخطيط البطاقة: آية عربية وحدها، أو آية عربية مع ترجمة تحتها وسطر عزو.
 * المساحات ثابتة ولا تتجاوز حدودها أي كتلة نصية.
 */
export function layoutCard(
  arabic: string,
  translation: CardTranslation | null | undefined,
  measure: Measure,
): CardLayout {
  const cleanArabic = arabic.trim()
  const trans = translation && translation.text.trim() ? translation : null

  if (!trans) {
    const { top, bottom, maxW } = CARD_METRICS.plain
    const maxH = bottom - top
    const fitted = fitText({
      text: cleanArabic,
      maxW,
      maxH,
      initial: initialArabicSize(cleanArabic.length),
      min: 30,
      step: 4,
      lineFactor: 1.85,
      font: arabicFont,
      measure,
    })
    const blockH = fitted.lines.length * fitted.lineHeight
    const arabicStartY = top + (maxH - blockH) / 2 + fitted.fontSize * 0.9
    return {
      arabic: fitted,
      arabicStartY,
      dividerY: null,
      translation: null,
      translationStartY: 0,
      attribution: null,
      attributionY: 0,
    }
  }

  const m = CARD_METRICS.withTranslation
  const arMaxH = m.arabicBottom - m.arabicTop
  const ar = fitText({
    text: cleanArabic,
    maxW: m.maxW,
    maxH: arMaxH,
    initial: initialArabicSize(cleanArabic.length),
    min: 24,
    step: 4,
    lineFactor: 1.8,
    font: arabicFont,
    measure,
  })
  const arBlockH = ar.lines.length * ar.lineHeight
  const arabicStartY = m.arabicTop + (arMaxH - arBlockH) / 2 + ar.fontSize * 0.9

  const trMaxH = m.translationBottom - m.translationTop
  const tr = fitText({
    text: trans.text.trim(),
    maxW: m.maxW,
    maxH: trMaxH,
    initial: 32,
    min: 20,
    step: 2,
    lineFactor: 1.5,
    font: (size) => translationFont(size, trans.dir),
    measure,
  })
  const trBlockH = tr.lines.length * tr.lineHeight
  const translationStartY = m.translationTop + (trMaxH - trBlockH) / 2 + tr.fontSize * 0.9

  return {
    arabic: ar,
    arabicStartY,
    dividerY: m.dividerY,
    translation: tr,
    translationStartY,
    attribution: cardAttribution(trans),
    attributionY: m.attributionY,
  }
}
