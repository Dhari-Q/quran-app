import { describe, expect, it } from 'vitest'
import { CARD_METRICS, cardAttribution, layoutCard, type CardTranslation, type Measure } from '../cardLayout'

/** قياس تقديري: كل حرف = نصف حجم الخط (يكفي لاختبار الملاءمة والاقتصاص) */
const measure: Measure = (text, font) => {
  const m = /(\d+(?:\.\d+)?)px/.exec(font)
  const size = m ? Number(m[1]) : 16
  return text.length * size * 0.5
}

const widthIn = (text: string, font: string) => measure(text, font)

describe('ayah card layout', () => {
  it('fits short Arabic at the largest size when there is no translation', () => {
    const layout = layoutCard('قُلْ هُوَ اللَّهُ أَحَدٌ', null, measure)
    expect(layout.translation).toBeNull()
    expect(layout.dividerY).toBeNull()
    expect(layout.attribution).toBeNull()
    expect(layout.arabic.fontSize).toBe(68)
    expect(layout.arabic.lines).toHaveLength(1)
    expect(layout.arabic.font).toContain('Amiri Quran')
    expect(layout.arabic.lines.length * layout.arabic.lineHeight).toBeLessThanOrEqual(
      CARD_METRICS.plain.bottom - CARD_METRICS.plain.top,
    )
    expect(layout.arabicStartY - layout.arabic.fontSize * 0.85).toBeGreaterThanOrEqual(CARD_METRICS.plain.top)
  })

  it('shrinks and truncates very long Arabic without overflowing the plain zone', () => {
    const long = 'كلمة '.repeat(400).trim()
    const layout = layoutCard(long, null, measure)
    const maxH = CARD_METRICS.plain.bottom - CARD_METRICS.plain.top
    expect(layout.arabic.truncated).toBe(true)
    expect(layout.arabic.fontSize).toBe(30)
    expect(layout.arabic.lines.at(-1)).toMatch(/…$/)
    expect(layout.arabic.lines.length * layout.arabic.lineHeight).toBeLessThanOrEqual(maxH)
    for (const line of layout.arabic.lines) {
      expect(widthIn(line, layout.arabic.font)).toBeLessThanOrEqual(CARD_METRICS.plain.maxW)
    }
    const last = layout.arabicStartY + (layout.arabic.lines.length - 1) * layout.arabic.lineHeight
    expect(last + layout.arabic.fontSize * 0.25).toBeLessThanOrEqual(CARD_METRICS.plain.bottom)
  })

  it('lays out Arabic plus an LTR translation with attribution in separate zones', () => {
    const tr: CardTranslation = {
      text: 'Say: He is Allah, the One.',
      dir: 'ltr',
      lang: 'en',
      label: 'English',
      author: 'Saheeh International',
    }
    const layout = layoutCard('قُلْ هُوَ اللَّهُ أَحَدٌ', tr, measure)
    const m = CARD_METRICS.withTranslation
    expect(layout.translation).not.toBeNull()
    expect(layout.dividerY).toBe(m.dividerY)
    expect(layout.attribution).toBe('English — Saheeh International')
    expect(layout.attributionY).toBe(m.attributionY)
    expect(layout.attributionY).toBeLessThan(CARD_METRICS.plain.bottom)

    const ar = layout.arabic
    const lastAr = layout.arabicStartY + (ar.lines.length - 1) * ar.lineHeight
    expect(lastAr + ar.fontSize * 0.25).toBeLessThanOrEqual(m.arabicBottom)

    const t = layout.translation!
    expect(t.font).toContain('Plex Arabic')
    expect(t.font).toContain('system-ui')
    expect(t.fontSize).toBeLessThan(ar.fontSize)
    const lastTr = layout.translationStartY + (t.lines.length - 1) * t.lineHeight
    expect(lastTr + t.fontSize * 0.25).toBeLessThanOrEqual(m.translationBottom)
    expect(layout.translationStartY - t.fontSize * 0.85).toBeGreaterThanOrEqual(m.translationTop)
  })

  it('truncates long bilingual text and keeps RTL translation direction', () => {
    const tr: CardTranslation = {
      text: 'لفظ '.repeat(600).trim(),
      dir: 'rtl',
      lang: 'ur',
      label: 'اردو',
      author: 'جالندھری',
    }
    const layout = layoutCard('كلمة '.repeat(600).trim(), tr, measure)
    const m = CARD_METRICS.withTranslation
    const t = layout.translation!
    expect(layout.arabic.truncated).toBe(true)
    expect(t.truncated).toBe(true)
    expect(t.font).toContain('"Amiri"')
    expect(layout.arabic.lines.length * layout.arabic.lineHeight).toBeLessThanOrEqual(m.arabicBottom - m.arabicTop)
    expect(t.lines.length * t.lineHeight).toBeLessThanOrEqual(m.translationBottom - m.translationTop)
    expect(layout.arabic.lines.at(-1)).toMatch(/…$/)
    expect(t.lines.at(-1)).toMatch(/…$/)
    for (const line of layout.arabic.lines) {
      expect(widthIn(line, layout.arabic.font)).toBeLessThanOrEqual(m.maxW)
    }
    for (const line of t.lines) {
      expect(widthIn(line, t.font)).toBeLessThanOrEqual(m.maxW)
    }
    const lastAr = layout.arabicStartY + (layout.arabic.lines.length - 1) * layout.arabic.lineHeight
    expect(lastAr + layout.arabic.fontSize * 0.25).toBeLessThanOrEqual(m.arabicBottom)
    const lastTr = layout.translationStartY + (t.lines.length - 1) * t.lineHeight
    expect(lastTr + t.fontSize * 0.25).toBeLessThanOrEqual(m.translationBottom)
  })

  it('builds attribution text and ignores blank translations', () => {
    expect(cardAttribution(null)).toBeNull()
    expect(cardAttribution({ text: 'x', dir: 'ltr', label: 'Русский', author: 'Elmir Kuliev' })).toBe(
      'Русский — Elmir Kuliev',
    )
    expect(cardAttribution({ text: 'x', dir: 'ltr', label: 'Français' })).toBe('Français')
    expect(cardAttribution({ text: 'x', dir: 'ltr', author: 'Diyanet İşleri' })).toBe('Diyanet İşleri')
    expect(cardAttribution({ text: 'x', dir: 'ltr', label: 'Same', author: 'Same' })).toBe('Same')
    expect(cardAttribution({ text: 'x', dir: 'ltr', label: '  ', author: ' ' })).toBeNull()

    const blank = layoutCard('نص', { text: '   ', dir: 'ltr', label: 'English' }, measure)
    expect(blank.translation).toBeNull()
    expect(blank.dividerY).toBeNull()
  })
})
