/**
 * تدقيق آلي لبيانات المصحف المنشورة في public/data — بلا اتصال بالشبكة.
 * يتحقق من: النص القرآني والصفحات والترجمات والتفاسير وتوقيتات الكلمات
 * وتطابق السجلات مع src/lib، ويعيد رمز خروج غير صفري عند أي خلل.
 *
 * الاستخدام: node scripts/audit-data.mjs  (أو npm run audit:data)
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ARABIC_SINGLE_TAFSIRS,
  EMPTY_WORD_ALLOWLIST,
  MISSING_CELL_REPAIRS,
  QURAN_EXPECTED,
  RECITERS,
  REPEAT_MARK,
  SPLIT_TAFSIRS,
  TAFSIR_SLUGS,
  TRANSLATIONS,
  TRANSLATED_TAFSIRS,
} from './data-registry.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA = join(ROOT, 'public', 'data')
const errors = []
const fail = (msg) => {
  if (errors.length < 200) errors.push(msg)
}
const ok = (msg) => console.log(`ok   ${msg}`)

function readJson(file) {
  if (!existsSync(file)) {
    fail(`missing file: ${file.slice(ROOT.length + 1)}`)
    return null
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    fail(`invalid JSON ${file.slice(ROOT.length + 1)}: ${e.message}`)
    return null
  }
}

function readSource(rel) {
  return readFileSync(join(ROOT, rel), 'utf8')
}

function quotedSlugs(src, pattern) {
  return [...src.matchAll(pattern)].map((m) => m[1])
}

const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join()

// ---------------------------------------------------------------------------
// 1) النص القرآني وسجل السور
// ---------------------------------------------------------------------------
const quran = readJson(join(DATA, 'quran.json'))
let counts = []
if (quran) {
  if (quran.totalAyahs !== QURAN_EXPECTED.ayahs) fail(`quran.json: totalAyahs=${quran.totalAyahs}`)
  if (!Array.isArray(quran.surahs) || quran.surahs.length !== QURAN_EXPECTED.surahs) {
    fail(`quran.json: expected ${QURAN_EXPECTED.surahs} surahs`)
  } else {
    let total = 0
    quran.surahs.forEach((s, i) => {
      if (s.number !== i + 1) fail(`quran.json: surah #${i + 1} has number ${s.number}`)
      if (typeof s.name !== 'string' || !s.name.trim()) fail(`quran.json: surah ${i + 1} missing name`)
      if (!Array.isArray(s.ayahs) || s.ayahs.length !== s.numberOfAyahs) {
        fail(`quran.json: surah ${i + 1} ayah count mismatch`)
        counts.push(0)
        return
      }
      s.ayahs.forEach((a, j) => {
        if (a.n !== j + 1) fail(`quran.json: ${i + 1}:${j + 1} has n=${a.n}`)
        if (typeof a.text !== 'string' || !a.text.trim()) fail(`quran.json: ${i + 1}:${j + 1} empty text`)
      })
      total += s.ayahs.length
      counts.push(s.ayahs.length)
    })
    if (total !== QURAN_EXPECTED.ayahs) fail(`quran.json: ${total} ayahs (expected ${QURAN_EXPECTED.ayahs})`)
    ok(`quran.json: ${quran.surahs.length} surahs, ${total} ayahs with text`)
  }

  const surahs = readJson(join(DATA, 'surahs.json'))
  if (Array.isArray(surahs)) {
    if (surahs.length !== QURAN_EXPECTED.surahs) fail(`surahs.json: ${surahs.length} entries`)
    surahs.forEach((meta, i) => {
      const s = quran.surahs[i]
      if (!s) return
      if (meta.number !== s.number) fail(`surahs.json: number mismatch at ${i + 1}`)
      if (meta.name !== s.name) fail(`surahs.json: name mismatch at ${i + 1}`)
      if (meta.numberOfAyahs !== s.numberOfAyahs) fail(`surahs.json: ayah count mismatch at ${i + 1}`)
      if (!['Meccan', 'Medinan'].includes(meta.revelationType)) {
        fail(`surahs.json: bad revelationType at ${i + 1}`)
      }
      if (typeof meta.englishName !== 'string' || !meta.englishName.trim()) {
        fail(`surahs.json: missing englishName at ${i + 1}`)
      }
    })
    ok(`surahs.json: ${surahs.length} surah metadata entries match quran.json`)
  } else if (surahs) {
    fail('surahs.json: expected an array')
  }
}

// ---------------------------------------------------------------------------
// 2) صفحات المصحف (604) وتغطية كل الآيات مرة واحدة
// ---------------------------------------------------------------------------
if (counts.length === QURAN_EXPECTED.surahs) {
  const pagesData = readJson(join(DATA, 'pages.json'))
  if (pagesData) {
    const expectedKeys = []
    counts.forEach((n, s) => {
      for (let a = 1; a <= n; a++) expectedKeys.push((s + 1) * 1000 + a)
    })
    if (pagesData.count !== QURAN_EXPECTED.pages) fail(`pages.json: count=${pagesData.count}`)
    if (!Array.isArray(pagesData.pages) || pagesData.pages.length !== QURAN_EXPECTED.pages) {
      fail(`pages.json: expected ${QURAN_EXPECTED.pages} pages`)
    } else {
      let cursor = 0
      let prevJuz = 0
      pagesData.pages.forEach((p, idx) => {
        const label = `pages.json: page ${idx + 1}`
        if (p.n !== idx + 1) fail(`${label} has n=${p.n}`)
        if (!Number.isInteger(p.juz) || p.juz < 1 || p.juz > QURAN_EXPECTED.juz) fail(`${label} bad juz`)
        if (p.juz < prevJuz) fail(`${label} juz out of order`)
        prevJuz = p.juz
        if (!Array.isArray(p.ayahs) || p.ayahs.length === 0) {
          fail(`${label} has no ayahs`)
          return
        }
        const keys = p.ayahs.map((pair) => {
          if (!Array.isArray(pair) || pair.length !== 2) {
            fail(`${label} bad ayah pair`)
            return -1
          }
          return pair[0] * 1000 + pair[1]
        })
        if (p.first !== keys[0] || p.last !== keys[keys.length - 1]) fail(`${label} first/last mismatch`)
        for (const key of keys) {
          if (expectedKeys[cursor] !== key) {
            fail(`${label} expected key ${expectedKeys[cursor]} got ${key}`)
            return
          }
          cursor++
        }
      })
      if (cursor !== expectedKeys.length) {
        fail(`pages.json: covered ${cursor}/${expectedKeys.length} ayahs`)
      } else {
        ok(`pages.json: ${pagesData.pages.length} pages covering all ${cursor} ayahs once`)
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 3) ترجمات معاني القرآن (9)
// ---------------------------------------------------------------------------
{
  const expected = TRANSLATIONS.map((t) => `translation-${t.slug}.json`)
  const actual = readdirSync(DATA).filter((f) => /^translation-.*\.json$/.test(f))
  if (!sameSet(actual, expected))
    fail(`translations: files mismatch (${actual.length} found, ${expected.length} expected)`)
  let totalAyahs = 0
  for (const tr of TRANSLATIONS) {
    const data = readJson(join(DATA, `translation-${tr.slug}.json`))
    if (!data) continue
    for (let s = 1; s <= 114; s++) {
      const arr = data[String(s)]
      if (!Array.isArray(arr)) {
        fail(`translation-${tr.slug}: surah ${s} missing`)
        continue
      }
      if (arr.length !== counts[s - 1]) fail(`translation-${tr.slug}: surah ${s} has ${arr.length} ayahs`)
      for (let a = 0; a < arr.length; a++) {
        if (typeof arr[a] !== 'string' || !arr[a].trim()) {
          fail(`translation-${tr.slug}: empty ${s}:${a + 1}`)
        }
      }
      totalAyahs += arr.length
    }
    if (Object.keys(data).length !== 114) fail(`translation-${tr.slug}: ${Object.keys(data).length} surah keys`)
  }
  if (totalAyahs === TRANSLATIONS.length * QURAN_EXPECTED.ayahs) {
    ok(`translations: ${TRANSLATIONS.length} files × ${QURAN_EXPECTED.ayahs} non-empty ayahs`)
  }
}

// ---------------------------------------------------------------------------
// 4) التفاسير: 4 عربية مفردة + القرطبي المقسّم + 11 ترجمة مقسّمة
// ---------------------------------------------------------------------------
{
  const expectedFiles = ARABIC_SINGLE_TAFSIRS.map((slug) => `tafsir-${slug}.json`)
  const actualFiles = readdirSync(DATA).filter((f) => /^tafsir-.*\.json$/.test(f))
  if (!sameSet(actualFiles, expectedFiles)) fail(`tafsirs: single-file mismatch (${actualFiles.join(', ')})`)

  const tafsirRoot = join(DATA, 'tafsir')
  const dirs = existsSync(tafsirRoot)
    ? readdirSync(tafsirRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : []
  if (!sameSet(dirs, SPLIT_TAFSIRS)) fail(`tafsirs: split directories mismatch (${dirs.sort().join(', ')})`)

  const isMissing = (x) => typeof x !== 'string' || !x.trim() || x.trim().startsWith('لم يُفرَّد')

  // العربية ذات الملف الواحد
  for (const slug of ARABIC_SINGLE_TAFSIRS) {
    const data = readJson(join(DATA, `tafsir-${slug}.json`))
    if (!data) continue
    if (Object.keys(data).length !== 114) fail(`tafsir-${slug}: ${Object.keys(data).length} surah keys`)
    let real = 0
    for (let s = 1; s <= 114; s++) {
      const arr = data[String(s)]
      if (!Array.isArray(arr)) {
        fail(`tafsir-${slug}: surah ${s} missing`)
        continue
      }
      if (arr.length !== counts[s - 1]) fail(`tafsir-${slug}: surah ${s} has ${arr.length} ayahs`)
      for (let a = 0; a < arr.length; a++) {
        if (typeof arr[a] !== 'string') fail(`tafsir-${slug}: non-string ${s}:${a + 1}`)
        else if (!isMissing(arr[a])) real++
      }
    }
    if (real < 5000) fail(`tafsir-${slug}: only ${real} real ayah commentaries`)
    else ok(`tafsir-${slug}.json: ${real} real ayah commentaries`)
  }

  // القرطبي المقسّم
  {
    let real = 0
    for (let s = 1; s <= 114; s++) {
      const arr = readJson(join(tafsirRoot, 'qurtubi', `${s}.json`))
      if (!Array.isArray(arr)) {
        fail(`qurtubi: surah ${s} not an array`)
        continue
      }
      if (arr.length !== counts[s - 1]) fail(`qurtubi: surah ${s} has ${arr.length} ayahs`)
      for (let a = 0; a < arr.length; a++) {
        if (typeof arr[a] !== 'string') fail(`qurtubi: non-string ${s}:${a + 1}`)
        else if (!isMissing(arr[a])) real++
      }
    }
    if (real < 5000) fail(`qurtubi: only ${real} real ayah commentaries`)
    else ok(`qurtubi: 114 split files, ${real} real ayah commentaries`)
  }

  // ترجمات التفاسير المقسّمة: بلا فراغات بعد فكّ التكرار
  let transReal = 0
  let transRepeats = 0
  for (const tf of TRANSLATED_TAFSIRS) {
    const dir = join(tafsirRoot, tf.slug)
    let repeats = 0
    let real = 0
    for (let s = 1; s <= 114; s++) {
      const raw = readJson(join(dir, `${s}.json`))
      if (!Array.isArray(raw)) {
        fail(`${tf.slug}: surah ${s} not an array`)
        continue
      }
      if (raw.length !== counts[s - 1]) fail(`${tf.slug}: surah ${s} has ${raw.length} ayahs`)
      let prev = ''
      for (let a = 0; a < raw.length; a++) {
        let v = raw[a]
        if (typeof v !== 'string') {
          fail(`${tf.slug}: non-string ${s}:${a + 1}`)
          v = ''
        } else if (v === REPEAT_MARK) {
          repeats++
          v = prev
        } else {
          prev = v
        }
        if (!v.trim()) {
          fail(`${tf.slug}: empty ${s}:${a + 1}`)
        } else {
          real++
        }
      }
    }
    if (real !== QURAN_EXPECTED.ayahs) fail(`${tf.slug}: ${real}/${QURAN_EXPECTED.ayahs} non-empty ayahs`)
    if (repeats === 0) fail(`${tf.slug}: no folded repeats found`)
    transReal += real
    transRepeats += repeats
  }
  if (transReal === TRANSLATED_TAFSIRS.length * QURAN_EXPECTED.ayahs) {
    ok(
      `translated tafsirs: ${TRANSLATED_TAFSIRS.length} × ${QURAN_EXPECTED.ayahs} non-empty ayahs ` +
        `(${transRepeats} repeats folded)`,
    )
  }

  // الخلايا المصلَحة موثّقة ومطابقة
  let repairCount = 0
  for (const [slug, surahs] of Object.entries(MISSING_CELL_REPAIRS)) {
    for (const [s, ayahs] of Object.entries(surahs)) {
      const arr = readJson(join(tafsirRoot, slug, `${s}.json`))
      if (!Array.isArray(arr)) continue
      for (const [a, text] of Object.entries(ayahs)) {
        repairCount++
        if (arr[Number(a) - 1] !== text) fail(`${slug}: repair mismatch at ${s}:${a}`)
      }
    }
  }
  ok(`tafsir repairs: ${repairCount} documented cells present`)
}

// ---------------------------------------------------------------------------
// 5) توقيتات الكلمات: 10 قرّاء × 114 سورة
// ---------------------------------------------------------------------------
{
  const segRoot = join(DATA, 'seg')
  const dirs = existsSync(segRoot)
    ? readdirSync(segRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : []
  const expectedReciters = RECITERS.map((r) => r.slug)
  if (!sameSet(dirs, expectedReciters)) fail(`seg: reciter directories mismatch (${dirs.sort().join(', ')})`)

  const emptyFound = new Set()
  const problems = []
  let files = 0
  let entries = 0
  let words = 0
  for (const rec of RECITERS) {
    for (let s = 1; s <= 114; s++) {
      const file = join(segRoot, rec.slug, `${s}.json`)
      if (!existsSync(file)) {
        problems.push(`missing ${rec.slug}/${s}.json`)
        continue
      }
      files++
      let data
      try {
        data = JSON.parse(readFileSync(file, 'utf8'))
      } catch (e) {
        problems.push(`${rec.slug}/${s}: ${e.message}`)
        continue
      }
      if (typeof data.u !== 'string' || !data.u.startsWith('https://')) problems.push(`${rec.slug}/${s}: bad audio url`)
      if (!Array.isArray(data.v) || data.v.length !== counts[s - 1]) {
        problems.push(`${rec.slug}/${s}: ${data.v?.length} ayahs (expected ${counts[s - 1]})`)
        continue
      }
      for (let i = 0; i < data.v.length; i++) {
        entries++
        const label = `${rec.slug}:${s}:${i + 1}`
        const entry = data.v[i]
        if (!Array.isArray(entry) || entry.length !== 3) {
          problems.push(`${label}: bad entry shape`)
          continue
        }
        const [start, end, list] = entry
        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) problems.push(`${label}: bad timing`)
        if (!Array.isArray(list)) {
          problems.push(`${label}: words not an array`)
          continue
        }
        if (list.length === 0) {
          emptyFound.add(label)
          continue
        }
        for (const w of list) {
          words++
          if (!Array.isArray(w) || w.length < 1 || w.length > 3 || w.some((x) => !Number.isFinite(x))) {
            problems.push(`${label}: bad word segment ${JSON.stringify(w)}`)
            break
          }
        }
      }
    }
  }
  for (const p of problems) fail(`seg: ${p}`)
  if (!sameSet([...emptyFound], EMPTY_WORD_ALLOWLIST)) {
    fail(
      `seg: empty-word entries mismatch (found: ${[...emptyFound].sort().join(', ') || 'none'}; ` +
        `expected: ${[...EMPTY_WORD_ALLOWLIST].sort().join(', ')})`,
    )
  }
  if (files === RECITERS.length * 114 && problems.length === 0) {
    ok(`seg: ${files} files (${RECITERS.length} reciters × 114), ${entries} ayah entries, ${words} word timings`)
    ok(`seg: ${emptyFound.size} documented empty-word entries match the allowlist`)
  }
}

// ---------------------------------------------------------------------------
// 6) تطابق السجلات مع كود التطبيق
// ---------------------------------------------------------------------------
{
  const appReciters = quotedSlugs(readSource('src/lib/reciters.ts'), /slug:\s*'([^']+)'/g)
  if (
    !sameSet(
      appReciters,
      RECITERS.map((r) => r.slug),
    )
  ) {
    fail(`registry: src/lib/reciters.ts slugs (${appReciters.join(', ')}) != data-registry`)
  }

  const appTafsirs = quotedSlugs(readSource('src/lib/tafsirs.ts'), /slug:\s*'([^']+)'/g)
  if (!sameSet(appTafsirs, TAFSIR_SLUGS)) {
    fail(`registry: src/lib/tafsirs.ts slugs (${appTafsirs.join(', ')}) != data-registry`)
  }

  const appTrans = quotedSlugs(readSource('src/lib/translations.ts'), /slug:\s*'([^']+)'/g)
  if (
    !sameSet(
      appTrans,
      TRANSLATIONS.map((t) => t.slug),
    )
  ) {
    fail(`registry: src/lib/translations.ts slugs (${appTrans.join(', ')}) != data-registry`)
  }

  const dataSrc = readSource('src/lib/data.ts')
  const splitBlock = dataSrc.match(/SPLIT_TAFSIRS\s*=\s*new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? ''
  const appSplit = quotedSlugs(splitBlock, /'([^']+)'/g)
  if (!sameSet(appSplit, SPLIT_TAFSIRS)) {
    fail(`registry: src/lib/data.ts SPLIT_TAFSIRS (${appSplit.join(', ')}) != data-registry`)
  }
  ok('registry: app and script registries match (reciters, tafsirs, translations, split flags)')
}

// ---------------------------------------------------------------------------
if (errors.length) {
  console.error(`\ndata audit FAILED (${errors.length} problem${errors.length === 1 ? '' : 's'}):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exitCode = 1
} else {
  console.log('\ndata audit passed ✓')
}
