/* جلب ترجمات التفاسير الكاملة (أهل السنة والجماعة) من مرآة spa5k/tafsir_api ( بيانات QuranEnc / QUL )
   وتحويلها إلى ملفات لكل سورة تحت public/data/tafsir/<slug>/<n>.json
   بصيغة: ["نص الآية 1", "نص الآية 2", ...] مع دمج النصوص المتكررة (المجموعات) برمز تكرار ↩
   لتقليل الحجم؛ يفكّه loadTafsirSurah في src/lib/data.ts.

   المصادر والتراخيص:
   - التفسير المختصر (Al-Mukhtasar) — مركز تفسير للدراسات القرآنية — شروط QuranEnc
   - تيسير الكريم الرحمن (السعدي) بترجماته — عبد الرحمن بن ناصر السعدي — شروط QuranEnc

   الاستخدام: node scripts/fetch-translated-tafsirs.mjs [slug ...] */

import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DATA, TAFSIR_DIR, stripHtml } from './tafsir-store.mjs'

/** يجب أن تطابق src/lib/tafsirs.ts */
export const TRANSLATED_TAFSIRS = [
  { slug: 'mukhtasar-en', edition: 'en-tafsir-al-mukhtasar' },
  { slug: 'mukhtasar-fr', edition: 'french-mokhtasar' },
  { slug: 'mukhtasar-es', edition: 'spanish-mokhtasar' },
  { slug: 'mukhtasar-id', edition: 'indonesian-mokhtasar' },
  { slug: 'mukhtasar-bn', edition: 'bengali-mokhtasar' },
  { slug: 'mukhtasar-tr', edition: 'turkish-mokhtasar' },
  { slug: 'mukhtasar-ru', edition: 'russian-mokhtasar' },
  { slug: 'saadi-ur', edition: 'ur-tafsir-as-saadi-urdu' },
  { slug: 'saadi-id', edition: 'id-tafsir-as-saadi' },
  { slug: 'saadi-tr', edition: 'turkish-tafsir-as-saadi-turkish' },
  { slug: 'saadi-ru', edition: 'ru-tafseer-al-saddi' },
]

/** علامة «مثل السابق» للنصوص المتكررة داخل السورة (تُفكّ عند التحميل) */
export const REPEAT_MARK = '↩'

/**
 * خلايا ناقصة في مرآة spa5k/QUL (٦ آيات محذوفة من المرآة رغم ورودها في الأصل):
 * تُستكمل عند الجلب كي لا تعود فارغة عند إعادة توليد الملفات.
 * - mukhtasar-en: من واجهة المختصر الرسمية (mokhtasr.com — كتاب english_mokhtasar)
 * - saadi-id: من نسخة meibassam/Quran-Data-JSON المطابقة لبقية السورة
 */
export const MISSING_CELL_REPAIRS = {
  'mukhtasar-en': {
    2: {
      3: "They are those who have faith in that which cannot be perceived through the senses and is hidden from us. However, Allah and His Messengers informed us about these matters, such as the Last Day. They perform the prayer in the manner that Allah legislated: its prerequisites, its pillars, its obligatory, and its highly recommended components. And they spend from that which Allah provided them as obligatory alms (Zakat) or voluntary charity (Ṣadaqah), hoping for Allah's reward. They are the ones who believe in the revelation that Allah sent down upon you, O Muhammad, just as he sent it upon the rest of the prophets (may peace be upon them) before you without prejudice. And they are those who firmly believe in the Hereafter and what it contains from reward and punishment.",
    },
    4: {
      98: 'Exempted from this warning are the weak men, women, and children with an excuse. They had no power to defend themselves from oppression and subjugation. They could not discover a path to free themselves from their subjugation. Perhaps Allah will pardon such people through His mercy and benevolence. Allah is Ever-Pardoning of His slaves and Oft-Forgiving of whoever repents among them.',
    },
    14: {
      49: 'On the day that the Earth will become a different Earth and the heavens will transform, you will see, O Messenger, the disbelievers and polytheists bound to each other in fetters. Their arms and legs will be chained to their necks. Their garments will be made from pitch (a highly flammable substance), and the fire will cover their grim faces.',
    },
    37: {
      165: "And we, the angels, stand in rows in Allah's worship and obedience and declare Him free from the attributes and descriptions which do not befit Him.",
    },
    42: {
      49: 'To Allah belongs the dominion of the heavens and the Earth. He creates whatever He wills and bestows whomever He wills with daughters and whomever He wills with sons, or grants whomever He wills with both sons and daughters and makes whoever He wills barren and childless. He knows what occurs and what will occur in the future. This is on account of the completeness of His knowledge and perfection of His wisdom. Nothing is hidden from Him; nothing is outside His ability.',
    },
  },
  'saadi-id': {
    72: {
      11: '”Dan di antara kami ada orang-orang yang shalih dan di antara kami ada (pula) yang tidak demikian halnya,” yaitu jin-jin fasik, keji dan kafir. “kami menempuh jalan yang berbeda-beda dan keinginan yang beraneka ragam. Masing-masing bangga atas kelompoknya sendiri.',
    },
  },
}

const TAG = process.env.TAFSIR_TAG ?? 'v1.4.0'
const BASE = `https://raw.githubusercontent.com/spa5k/tafsir_api/${TAG}/tafsir`
const HEADERS = { 'User-Agent': 'quran-app/1.0' }
const CONCURRENCY = 6
const RETRIES = 4

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchSurah(edition, n) {
  let lastErr
  for (let i = 0; i < RETRIES; i++) {
    try {
      const res = await fetch(`${BASE}/${edition}/${n}.json`, { headers: HEADERS })
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (e) {
      lastErr = e
      await sleep(500 * (i + 1))
    }
  }
  throw lastErr
}

/** إزالة محارف التحكم غير المسموح بها في JSON/HTML مع إبقاء الأسطر الجديدة */
function stripControlChars(s) {
  let out = ''
  for (const ch of s) {
    const code = ch.charCodeAt(0)
    if (code >= 32 || code === 10 || code === 9) out += ch
  }
  return out
}

function cleanText(raw) {
  let text = stripControlChars(String(raw ?? '').replace(/\r\n?/g, '\n'))
  const hadHtml = /<[a-z/][^>]*>/i.test(text) || /&(?:[a-z]+|#\d+);/i.test(text)
  if (hadHtml) text = stripHtml(text)
  else text = text.trim()
  return { text, hadHtml }
}

async function fetchEdition(def, counts) {
  const { slug, edition } = def
  console.log(`tafsir ${slug}: downloading ${edition} @ ${TAG}…`)
  const files = new Array(114)
  let next = 1
  const worker = async () => {
    while (next <= 114) {
      const n = next++
      files[n - 1] = await fetchSurah(edition, n)
      if (files[n - 1] == null) throw new Error(`${slug}: surah ${n} is missing (404)`)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  const dir = join(TAFSIR_DIR, slug)
  await mkdir(dir, { recursive: true })

  let bytes = 0
  let real = 0
  let missing = 0
  let repeated = 0
  let htmlFixed = 0
  let repaired = 0

  for (let s = 1; s <= 114; s++) {
    const want = counts[s - 1]
    const raw = files[s - 1]
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.ayahs) ? raw.ayahs : []
    const arr = new Array(want).fill('')
    for (const item of list) {
      const a = Number(item?.ayah)
      if (!(a >= 1 && a <= want)) continue
      const { text, hadHtml } = cleanText(item?.text)
      if (hadHtml) htmlFixed++
      arr[a - 1] = text
    }
    // استكمال الخلايا الناقصة المعروفة في المرآة
    const repairs = MISSING_CELL_REPAIRS[slug]?.[s]
    if (repairs) {
      for (const [a, text] of Object.entries(repairs)) {
        if (!arr[Number(a) - 1]) {
          arr[Number(a) - 1] = text
          repaired++
        }
      }
    }
    // دمج النصوص المتطابقة المتتالية (المجموعات) — يُفكّ عند التحميل
    const out = []
    let prev = ''
    let prevWasRepeat = false
    for (let i = 0; i < want; i++) {
      const v = arr[i]
      if (!v) {
        missing++
        out.push('')
        prev = ''
        prevWasRepeat = false
        continue
      }
      real++
      if (prev && v === prev && !prevWasRepeat) {
        out.push(REPEAT_MARK)
        repeated++
        prevWasRepeat = true
      } else if (prevWasRepeat && v === prev) {
        out.push(REPEAT_MARK)
      } else {
        out.push(v)
        prev = v
        prevWasRepeat = false
      }
    }
    const body = JSON.stringify(out)
    bytes += Buffer.byteLength(body, 'utf8')
    await writeFile(join(dir, `${s}.json`), body, 'utf8')
  }

  if (missing > 50) throw new Error(`${slug}: too many missing ayahs (${missing})`)
  console.log(
    `tafsir ${slug}: ${(bytes / 1048576).toFixed(2)} MB · ${real}/6236 ayahs · ${missing} missing · ` +
      `${repaired} repaired · ${repeated} repeats folded · ${htmlFixed} HTML-cleaned`,
  )
  return bytes
}

const quran = JSON.parse(await readFile(join(DATA, 'quran.json'), 'utf8'))
const counts = quran.surahs.map((s) => s.numberOfAyahs)
if (counts.length !== 114) throw new Error('quran.json: unexpected surah count')
const only = process.argv.slice(2)

let totalBytes = 0
for (const def of TRANSLATED_TAFSIRS) {
  if (only.length && !only.includes(def.slug)) continue
  try {
    totalBytes += await fetchEdition(def, counts)
  } catch (e) {
    console.error(`tafsir ${def.slug} FAILED: ${e.message}`)
    process.exitCode = 1
  }
}
console.log(`done: ${(totalBytes / 1048576).toFixed(2)} MB total`)
