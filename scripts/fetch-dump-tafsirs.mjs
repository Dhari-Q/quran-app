/* جلب التفاسير الكبرى من api.islamic.app (المصدر: quran.com) وتحويلها لملفات لكل سورة.
   التفاسير: ابن كثير · السعدي · الطبري · القرطبي
   الاستخدام: node scripts/fetch-dump-tafsirs.mjs [slug ...]
*/
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DATA, ROOT, writeTafsir } from './tafsir-store.mjs'

const SOURCES = [
  { slug: 'ibnkathir', src: 'https://api.islamic.app/v1/quran/tafsirs/ar-tafsir-ibn-kathir' },
  { slug: 'saadi', src: 'https://api.islamic.app/v1/quran/tafsirs/ar-tafseer-al-saddi' },
  { slug: 'tabari', src: 'https://api.islamic.app/v1/quran/tafsirs/ar-tafsir-al-tabari' },
  { slug: 'qurtubi', src: 'https://api.islamic.app/v1/quran/tafsirs/ar-tafseer-al-qurtubi' },
]

const quran = JSON.parse(readFileSync(join(DATA, 'quran.json'), 'utf8'))
const counts = quran.surahs.map((s) => s.numberOfAyahs)
const only = process.argv.slice(2)

for (const { slug, src } of SOURCES) {
  if (only.length && !only.includes(slug)) continue
  const cache = join(ROOT, `.${slug}-cache.json`)
  if (!existsSync(cache)) {
    console.log(`${slug}: downloading dump…`)
    const res = await fetch(src, { headers: { 'User-Agent': 'quran-app/1.0' } })
    if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`)
    writeFileSync(cache, await res.text())
  } else {
    console.log(`${slug}: using cache`)
  }
  const raw = JSON.parse(readFileSync(cache, 'utf8'))
  const ayahs = raw.data?.ayahs ?? []
  if (ayahs.length < 6000) throw new Error(`${slug}: too few ayahs (${ayahs.length})`)
  const bySurah = {}
  for (const s of quran.surahs) bySurah[String(s.number)] = new Array(s.numberOfAyahs).fill('')
  for (const a of ayahs) {
    const [s, n] = String(a.verse_key ?? '')
      .split(':')
      .map(Number)
    if (!bySurah[String(s)] || !(n >= 1 && n <= bySurah[String(s)].length)) continue
    const html = a.text ?? ''
    if (!bySurah[String(s)][n - 1]) bySurah[String(s)][n - 1] = html
  }
  // إزالة وسوم HTML بعد التجميع
  const { stripHtml } = await import('./tafsir-store.mjs')
  for (const key of Object.keys(bySurah)) {
    bySurah[key] = bySurah[key].map((html) => (html ? stripHtml(html) : ''))
  }
  const { bytes, missing } = await writeTafsir(slug, bySurah, counts)
  console.log(`${slug}: ${Math.round(bytes / 1024)} KB · missing ${missing}`)
}
