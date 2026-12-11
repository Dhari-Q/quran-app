import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public')

/* ----------------------------- ترميز PNG ----------------------------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crc])
}

function encodePNG(w, h, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc(h * (w * 4 + 1))
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0 // filter: none
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* ------------------------------ الرسم ------------------------------ */
function hex(c) {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255]
}

function makeCanvas(size) {
  const buf = Buffer.alloc(size * size * 4)
  return { buf, size }
}

function setPx(c, x, y, col, alpha = 1) {
  x = Math.round(x)
  y = Math.round(y)
  if (x < 0 || y < 0 || x >= c.size || y >= c.size) return
  const i = (y * c.size + x) * 4
  const a = alpha * (col[3] / 255)
  const ia = 1 - a
  c.buf[i] = Math.round(col[0] * a + c.buf[i] * ia)
  c.buf[i + 1] = Math.round(col[1] * a + c.buf[i + 1] * ia)
  c.buf[i + 2] = Math.round(col[2] * a + c.buf[i + 2] * ia)
  c.buf[i + 3] = Math.round(255 * a + c.buf[i + 3] * ia)
}

function fillRect(c, x, y, w, h, col, alpha = 1) {
  for (let yy = Math.max(0, y | 0); yy < Math.min(c.size, (y + h) | 0); yy++)
    for (let xx = Math.max(0, x | 0); xx < Math.min(c.size, (x + w) | 0); xx++) setPx(c, xx, yy, col, alpha)
}

function fillGradientV(c, top, bottom) {
  for (let y = 0; y < c.size; y++) {
    const t = y / (c.size - 1)
    const col = [
      Math.round(top[0] + (bottom[0] - top[0]) * t),
      Math.round(top[1] + (bottom[1] - top[1]) * t),
      Math.round(top[2] + (bottom[2] - top[2]) * t),
      255,
    ]
    for (let x = 0; x < c.size; x++) setPx(c, x, y, col)
  }
}

/** ملء مضلّع بمسح أفقي (scanline) */
function fillPoly(c, pts, col, alpha = 1) {
  const ys = pts.map((p) => p[1])
  const minY = Math.max(0, Math.floor(Math.min(...ys)))
  const maxY = Math.min(c.size - 1, Math.ceil(Math.max(...ys)))
  for (let y = minY; y <= maxY; y++) {
    const yc = y + 0.5
    const xs = []
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i]
      const [x2, y2] = pts[(i + 1) % pts.length]
      if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) {
        xs.push(x1 + ((yc - y1) / (y2 - y1)) * (x2 - x1))
      }
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const from = Math.max(0, Math.round(xs[i]))
      const to = Math.min(c.size - 1, Math.round(xs[i + 1]))
      for (let x = from; x <= to; x++) setPx(c, x, y, col, alpha)
    }
  }
}

function strokePoly(c, pts, col, width, alpha = 1) {
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    const dx = x2 - x1
    const dy = y2 - y1
    const len = Math.hypot(dx, dy)
    const steps = Math.ceil(len * 2)
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const px = x1 + dx * t
      const py = y1 + dy * t
      const r = width / 2
      for (let oy = -r; oy <= r; oy++)
        for (let ox = -r; ox <= r; ox++)
          if (ox * ox + oy * oy <= r * r) setPx(c, px + ox, py + oy, col, alpha)
    }
  }
}

function fillCircle(c, cx, cy, r, col, alpha = 1) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx
      const dy = y - cy
      if (dx * dx + dy * dy <= r * r) setPx(c, x, y, col, alpha)
    }
}

/* ------------------------------ الأيقونة ------------------------------ */
const NAVY_TOP = hex('#0d1b30')
const NAVY_BOTTOM = hex('#050a14')
const GOLD = hex('#d6b25c')
const GOLD_LIGHT = hex('#f2dda0')
const GOLD_DEEP = hex('#9a7526')
const CREAM = hex('#f7e9c2')

function drawIcon(size, { maskable = false } = {}) {
  const c = makeCanvas(size)
  fillGradientV(c, NAVY_TOP, NAVY_BOTTOM)

  const s = size / 512 // مقياس موحّد
  const pad = maskable ? 96 * s : 40 * s

  // إطار ذهبي مزدوج
  strokePoly(
    c,
    [
      [pad, pad],
      [size - pad, pad],
      [size - pad, size - pad],
      [pad, size - pad],
      [pad, pad],
    ],
    GOLD,
    Math.max(2, 4 * s),
    0.9,
  )
  const p2 = pad + 14 * s
  strokePoly(
    c,
    [
      [p2, p2],
      [size - p2, p2],
      [size - p2, size - p2],
      [p2, size - p2],
      [p2, p2],
    ],
    GOLD_DEEP,
    Math.max(1, 2 * s),
    0.55,
  )

  // نجمة فوق الكتاب
  const cx = size / 2
  const starY = size * 0.3
  const starR = 34 * s
  const star = []
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? starR : starR * 0.42
    const a = (Math.PI / 4) * i - Math.PI / 2
    star.push([cx + r * Math.cos(a), starY + r * Math.sin(a)])
  }
  fillPoly(c, star, GOLD_LIGHT, 0.95)

  // الكتاب المفتوح: صفحتان متطاويتان + كعب داكن
  const bookTop = size * 0.44
  const bookBottom = size * 0.78
  const midX = cx
  const gap = 10 * s
  const lift = 26 * s // ارتفاع منحنى الصفحة العلوي
  const outer = 150 * s

  // الصفحة اليمنى
  fillPoly(
    c,
    [
      [midX + gap, bookTop + lift],
      [midX + outer, bookTop - lift * 0.4],
      [midX + outer, bookBottom - 14 * s],
      [midX + gap, bookBottom],
    ],
    CREAM,
    0.96,
  )
  // الصفحة اليسرى
  fillPoly(
    c,
    [
      [midX - gap, bookTop + lift],
      [midX - outer, bookTop - lift * 0.4],
      [midX - outer, bookBottom - 14 * s],
      [midX - gap, bookBottom],
    ],
    CREAM,
    0.96,
  )
  // حدود الصفحات
  strokePoly(
    c,
    [
      [midX + gap, bookTop + lift],
      [midX + outer, bookTop - lift * 0.4],
      [midX + outer, bookBottom - 14 * s],
      [midX + gap, bookBottom],
      [midX + gap, bookTop + lift],
    ],
    GOLD_DEEP,
    Math.max(2, 4 * s),
    0.95,
  )
  strokePoly(
    c,
    [
      [midX - gap, bookTop + lift],
      [midX - outer, bookTop - lift * 0.4],
      [midX - outer, bookBottom - 14 * s],
      [midX - gap, bookBottom],
      [midX - gap, bookTop + lift],
    ],
    GOLD_DEEP,
    Math.max(2, 4 * s),
    0.95,
  )

  // خطوط سطر خفيفة على الصفحتين
  const lineCol = hex('#8a7a52')
  for (let i = 1; i <= 4; i++) {
    const t = i / 5.4
    const yL = bookTop + lift + (bookBottom - bookTop - lift) * t
    const yR = bookTop + lift * (1 - t) - lift * 0.4 * t + (bookBottom - bookTop - lift) * t
    const xIn = 30 * s
    strokePoly(
      c,
      [
        [midX - gap - xIn, yL],
        [midX - outer + 24 * s, yL - 10 * s],
      ],
      lineCol,
      Math.max(1, 3 * s),
      0.5,
    )
    strokePoly(
      c,
      [
        [midX + gap + xIn, yR],
        [midX + outer - 24 * s, yR - 10 * s],
      ],
      lineCol,
      Math.max(1, 3 * s),
      0.5,
    )
  }

  // كعب الكتاب (خط ذهبي مركزي)
  strokePoly(
    c,
    [
      [midX, bookTop + lift],
      [midX, bookBottom],
    ],
    GOLD,
    Math.max(3, 7 * s),
    0.95,
  )

  // هالة خفيفة حول النجمة
  fillCircle(c, cx, starY, starR * 1.9, GOLD, 0.08)

  return encodePNG(size, size, c.buf)
}

/* ------------------------------ التوليد ------------------------------ */
mkdirSync(OUT, { recursive: true })

const jobs = [
  ['icon-192.png', 192, {}],
  ['icon-512.png', 512, {}],
  ['icon-maskable-512.png', 512, { maskable: true }],
]

for (const [name, size, opts] of jobs) {
  const png = drawIcon(size, opts)
  writeFileSync(join(OUT, name), png)
  console.log(`  icon ok ${name} ${size}x${size} (${(png.length / 1024).toFixed(1)}KB)`)
}

console.log('ICONS DONE')
