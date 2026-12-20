/* جلب تفسير ابن كثير كاملاً (العربية) وتحويله لصيغة التطبيق
   المصدر: api.islamic.app (منسوب لمصدر quran.com، المورد id=14)
   الإخراج: public/data/tafsir-ibnkathir.json بصيغة {surah: [نص الآية...]}
*/
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'

const SRC = 'https://api.islamic.app/v1/quran/tafsirs/ar-tafsir-ibn-kathir'
const CACHE = '.ibnkathir-cache.json'
const OUT = 'public/data/tafsir-ibnkathir.json'

// HTML → نص: فقرات newlines، إزالة الوسوم مع الإبقاء على المحتوى
function stripHtml(html) {
  return (
    html
      // حذف فقرة اقتباس الآية (qpc-hafs) وحدها — الآية معروضة أصلاً في رأس اللوحة
      .replace(/<p><span class="arabic qpc-hafs">[^<]*<\/span><\/p>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  )
}

// 1) جلب مع تخزين مؤقت
if (!existsSync(CACHE)) {
  console.log('downloading Ibn Kathir dump (~12.5 MB)…')
  const r = await fetch(SRC)
  if (!r.ok) throw new Error(`fetch failed: ${r.status}`)
  writeFileSync(CACHE, await r.text())
  console.log('cached.')
} else {
  console.log('using cache.')
}
const raw = JSON.parse(readFileSync(CACHE, 'utf8'))
const ayahs = raw.data?.ayahs ?? []
if (ayahs.length < 6000) throw new Error(`too few ayahs: ${ayahs.length}`)
console.log('source ayahs:', ayahs.length)

// 2) فهرس بالآية
const byKey = new Map()
for (const a of ayahs) {
  const t = stripHtml(a.text ?? '')
  if (t) byKey.set(a.verse_key, t)
}

// 3) مطابقة مع quran.json (حقول: surahs[].number / ayahs[].n)
const quran = JSON.parse(readFileSync('public/data/quran.json', 'utf8'))
const out = {}
let missing = []
let total = 0
for (const s of quran.surahs) {
  const arr = []
  for (let i = 1; i <= s.ayahs.length; i++) {
    const key = `${s.number}:${i}`
    const t = byKey.get(key)
    if (t) {
      arr.push(t)
    } else {
      arr.push('لم يُفرَّد لهذه الآية تفسير مستقل في تفسير ابن كثير؛ نُذكرها ضمن ما قبلها.')
      missing.push(key)
    }
    total++
  }
  out[String(s.number)] = arr
}

// 4) كتابة
mkdirSync('public/data', { recursive: true })
writeFileSync(OUT, JSON.stringify(out))
const kb = Math.round(readFileSync(OUT).length / 1024)
console.log(`written: ${OUT} (${kb} KB)`)
console.log('total ayahs:', total, '| missing:', missing.length)
if (missing.length) console.log('missing keys:', missing.join(', '))
