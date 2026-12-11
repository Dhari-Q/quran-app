/* جلب تفسير السعدي (تيسير الكريم الرحمن) وتحويله لصيغة التطبيق
   المصدر: api.islamic.app — ar-tafseer-al-saddi (عبد الرحمن بن ناصر السعدي)
*/
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'

const SRC = 'https://api.islamic.app/v1/quran/tafsirs/ar-tafseer-al-saddi'
const CACHE = '.saadi-cache.json'
const OUT = 'public/data/tafsir-saadi.json'

function stripHtml(html) {
  return html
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
}

if (!existsSync(CACHE)) {
  console.log('downloading as-Sa\'di dump…')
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
console.log('source ayahs:', ayahs.length, '| edition:', raw.data?.edition?.name)

const byKey = new Map()
for (const a of ayahs) {
  const t = stripHtml(a.text ?? '')
  if (t) byKey.set(a.verse_key, t)
}

const quran = JSON.parse(readFileSync('public/data/quran.json', 'utf8'))
const out = {}
let missing = []
for (const s of quran.surahs) {
  const arr = []
  for (let i = 1; i <= s.ayahs.length; i++) {
    const key = `${s.number}:${i}`
    const t = byKey.get(key)
    if (t) arr.push(t)
    else {
      arr.push('لم يُفرَّد لهذه الآية تفسير مستقل في تفسير السعدي؛ نُذكرها ضمن ما قبلها.')
      missing.push(key)
    }
  }
  out[String(s.number)] = arr
}

mkdirSync('public/data', { recursive: true })
writeFileSync(OUT, JSON.stringify(out))
console.log(`written: ${OUT} (${Math.round(readFileSync(OUT).length / 1024)} KB)`)
console.log('missing:', missing.length, missing.length <= 40 ? missing.join(', ') : '(>40)')
