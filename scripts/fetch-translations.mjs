/* جلب ترجمات معاني القرآن (طبعة واحدة لكل لغة) من api.alquran.cloud وتحويلها إلى
   public/data/translation-<slug>.json بصيغة: { "1": ["...", ...], ... }
   الاستخدام: node scripts/fetch-translations.mjs [slug ...] */
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA = join(ROOT, 'public', 'data')

/** ترجمات لمعاني القرآن — يجب أن تطابق src/lib/translations.ts */
export const TRANSLATIONS = [
  { slug: 'en-sahih', edition: 'en.sahih' },
  { slug: 'ur-jalandhry', edition: 'ur.jalandhry' },
  { slug: 'bn-muhiuddin', edition: 'bn.bengali' },
  { slug: 'id-indonesian', edition: 'id.indonesian' },
  { slug: 'fr-hamidullah', edition: 'fr.hamidullah' },
  { slug: 'es-cortes', edition: 'es.cortes' },
  { slug: 'tr-diyanet', edition: 'tr.diyanet' },
  { slug: 'ru-kuliev', edition: 'ru.kuliev' },
  { slug: 'ms-basmeih', edition: 'ms.basmeih' },
]

async function fetchOne(t, counts) {
  const url = `https://api.alquran.cloud/v1/quran/${t.edition}`
  console.log(`translation ${t.slug}: downloading ${t.edition}…`)
  const res = await fetch(url, { headers: { 'User-Agent': 'quran-app/1.0' } })
  if (!res.ok) throw new Error(`${t.slug}: HTTP ${res.status}`)
  const json = await res.json()
  if (json.code !== 200 || !json.data?.surahs) throw new Error(`${t.slug}: bad payload`)
  const out = {}
  let total = 0
  for (const s of json.data.surahs) {
    const want = counts[s.number - 1]
    const arr = new Array(want).fill('')
    for (const a of s.ayahs) {
      const idx = a.numberInSurah - 1
      if (idx >= 0 && idx < want) {
        arr[idx] = String(a.text ?? '').trim()
        total++
      }
    }
    out[String(s.number)] = arr
  }
  if (total < 6236) throw new Error(`${t.slug}: only ${total} ayahs`)
  const path = join(DATA, `translation-${t.slug}.json`)
  const body = JSON.stringify(out)
  await writeFile(path, body, 'utf8')
  console.log(`translation ${t.slug}: ${(body.length / 1048576).toFixed(2)} MB · ${total} ayahs`)
}

const quran = JSON.parse(await readFile(join(DATA, 'quran.json'), 'utf8'))
const counts = quran.surahs.map((s) => s.numberOfAyahs)
const only = process.argv.slice(2)
await mkdir(DATA, { recursive: true })
for (const t of TRANSLATIONS) {
  if (only.length && !only.includes(t.slug)) continue
  try {
    await fetchOne(t, counts)
  } catch (e) {
    console.error(`translation ${t.slug} FAILED: ${e.message}`)
    process.exitCode = 1
  }
}
