import { ayahLink } from '../components/Toast'

/** أبعاد بطاقة المشاركة (عمودية تناسب واتساب/انستغرام) */
const W = 1080
const H = 1350

const GOLD = '#d6b25c'
const GOLD_BRIGHT = '#f2dda0'
const TEXT = '#f4ecd8'
const MUTED = 'rgba(160, 175, 195, 0.92)'
const SITE = 'dhariq.github.io/quran-app'

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
const arNum = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)])

interface CardOpts {
  surahName: string
  surahNumber: number
  ayahN: number
  text: string
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** تقسيم النص إلى أسطر بعرض أقصى (قياس الكلمات) */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w
    if (!cur || ctx.measureText(cand).width <= maxW) cur = cand
    else {
      lines.push(cur)
      cur = w
    }
  }
  if (cur) lines.push(cur)
  return lines
}

/** زخرفة فاصلة: خط ذهبي + معيّن في الوسط */
function drawDivider(ctx: CanvasRenderingContext2D, y: number) {
  const cx = W / 2
  ctx.strokeStyle = 'rgba(214, 178, 92, 0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - 210, y)
  ctx.lineTo(cx - 26, y)
  ctx.moveTo(cx + 26, y)
  ctx.lineTo(cx + 210, y)
  ctx.stroke()
  ctx.fillStyle = GOLD
  ctx.beginPath()
  ctx.moveTo(cx, y - 9)
  ctx.lineTo(cx + 9, y)
  ctx.lineTo(cx, y + 9)
  ctx.lineTo(cx - 9, y)
  ctx.closePath()
  ctx.fill()
}

/** زوايا ذهبية على الإطار */
function drawCorners(ctx: CanvasRenderingContext2D) {
  const x0 = 60
  const y0 = 60
  const x1 = W - 60
  const y1 = H - 60
  const L = 54
  ctx.strokeStyle = 'rgba(242, 221, 160, 0.75)'
  ctx.lineWidth = 3
  ctx.beginPath()
  // أعلى يمين
  ctx.moveTo(x1 - L, y0)
  ctx.lineTo(x1, y0)
  ctx.lineTo(x1, y0 + L)
  // أعلى يسار
  ctx.moveTo(x0 + L, y0)
  ctx.lineTo(x0, y0)
  ctx.lineTo(x0, y0 + L)
  // أسفل يمين
  ctx.moveTo(x1 - L, y1)
  ctx.lineTo(x1, y1)
  ctx.lineTo(x1, y1 - L)
  // أسفل يسار
  ctx.moveTo(x0 + L, y1)
  ctx.lineTo(x0, y1)
  ctx.lineTo(x0, y1 - L)
  ctx.stroke()
}

async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load('68px "Amiri Quran"'),
      document.fonts.load('34px "Plex Arabic"'),
      document.fonts.load('600 40px "Plex Arabic"'),
    ])
  } catch {
    /* تجاهل — يُستخدم الخط الاحتياطي */
  }
  try {
    await document.fonts.ready
  } catch {
    /* تجاهل */
  }
}

/** يرسم بطاقة الآية ويعيدها كصورة PNG */
export async function renderAyahCard(o: CardOpts): Promise<Blob> {
  await ensureFonts()

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  // خلفية متدرجة + توهج ذهبي خفيف
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#0d1b32')
  bg.addColorStop(0.55, '#081020')
  bg.addColorStop(1, '#050a14')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, 760)
  glow.addColorStop(0, 'rgba(214, 178, 92, 0.10)')
  glow.addColorStop(1, 'rgba(214, 178, 92, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // الإطاران
  ctx.strokeStyle = 'rgba(214, 178, 92, 0.55)'
  ctx.lineWidth = 3
  roundRect(ctx, 60, 60, W - 120, H - 120, 34)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(214, 178, 92, 0.22)'
  ctx.lineWidth = 1.5
  roundRect(ctx, 80, 80, W - 160, H - 160, 26)
  ctx.stroke()
  drawCorners(ctx)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.direction = 'rtl'

  // الترويسة
  ctx.fillStyle = GOLD
  ctx.font = '600 36px "Plex Arabic", sans-serif'
  ctx.fillText('المصحف الشريف', W / 2, 158)
  ctx.fillStyle = MUTED
  ctx.font = '400 24px "Plex Arabic", sans-serif'
  ctx.fillText('القرآن الكريم برواية حفص عن عاصم', W / 2, 202)

  drawDivider(ctx, 246)

  // نص الآية — حجم يتكيف مع الطول كي لا يتجاوز المساحة
  const maxW = W - 250
  const areaTop = 300
  const areaBottom = H - 300
  const maxH = areaBottom - areaTop
  const len = o.text.length
  let size = len <= 90 ? 68 : len <= 180 ? 58 : len <= 300 ? 50 : 44
  let lines: string[] = []
  for (; size >= 30; size -= 4) {
    ctx.font = `${size}px "Amiri Quran", serif`
    lines = wrapLines(ctx, o.text, maxW)
    if (lines.length * size * 1.85 <= maxH) break
  }
  const lineH = size * 1.85
  const blockH = lines.length * lineH
  const startY = areaTop + (maxH - blockH) / 2 + size * 0.9

  ctx.fillStyle = TEXT
  ctx.font = `${size}px "Amiri Quran", serif`
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * lineH))

  // فاصل سفلي
  drawDivider(ctx, H - 300)

  // اسم السورة ورقم الآية
  ctx.fillStyle = GOLD_BRIGHT
  ctx.font = '600 42px "Plex Arabic", sans-serif'
  ctx.fillText(`${o.surahName} · الآية ${arNum(o.ayahN)}`, W / 2, H - 236)
  ctx.fillStyle = MUTED
  ctx.font = '400 26px "Plex Arabic", sans-serif'
  ctx.fillText('لوجه الله — صدقة جارية', W / 2, H - 188)
  ctx.fillStyle = 'rgba(214, 178, 92, 0.75)'
  ctx.font = '400 24px "Plex Arabic", sans-serif'
  ctx.fillText(SITE, W / 2, H - 146)

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  })
}

export type CardResult = 'shared' | 'downloaded' | 'failed'

/** مشاركة البطاقة عبر النظام، أو تنزيلها كبديل */
export async function shareAyahCard(o: CardOpts): Promise<CardResult> {
  let blob: Blob
  try {
    blob = await renderAyahCard(o)
  } catch {
    return 'failed'
  }
  const file = new File([blob], `ayah-${o.surahNumber}-${o.ayahN}.png`, {
    type: 'image/png',
  })
  const text = `﴿${o.text}﴾\n[${o.surahName}: ${o.ayahN}]\n${ayahLink(o.surahNumber, o.ayahN)}`

  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        text,
        title: `${o.surahName} — ${o.ayahN}`,
      })
      return 'shared'
    } catch {
      /* المستخدم أغلق نافذة المشاركة — نكمل إلى التنزيل */
    }
  }

  try {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    return 'downloaded'
  } catch {
    return 'failed'
  }
}
