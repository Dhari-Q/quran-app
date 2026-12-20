import { mkdir, writeFile, readFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA = join(ROOT, 'public', 'data')
const FONTS_DIR = join(ROOT, 'public', 'fonts')

const TAFSIRS = [
  { id: 'ar.muyassar', slug: 'muyassar' },
  { id: 'ar.jalalayn', slug: 'jalalayn' },
  { id: 'ar.baghawi', slug: 'baghawi' },
  { id: 'ar.waseet', slug: 'waseet' },
]

const FONTS = [
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/amiri-quran@latest/arabic-400-normal.woff2',
    out: 'amiri-quran-400.woff2',
  },
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/amiri@latest/arabic-400-normal.woff2',
    out: 'amiri-400.woff2',
  },
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/amiri@latest/arabic-700-normal.woff2',
    out: 'amiri-700.woff2',
  },
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/ibm-plex-sans-arabic@latest/arabic-400-normal.woff2',
    out: 'plex-arabic-400.woff2',
  },
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/ibm-plex-sans-arabic@latest/arabic-500-normal.woff2',
    out: 'plex-arabic-500.woff2',
  },
  {
    url: 'https://cdn.jsdelivr.net/fontsource/fonts/ibm-plex-sans-arabic@latest/arabic-600-normal.woff2',
    out: 'plex-arabic-600.woff2',
  },
]

async function exists(p) {
  try {
    await stat(p)
    return true
  } catch {
    return false
  }
}

async function getJson(url, tries = 4) {
  let lastErr
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'quran-app/1.0' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`)
      return await res.json()
    } catch (e) {
      lastErr = e
      await new Promise((r) => setTimeout(r, 700 * (i + 1)))
    }
  }
  throw lastErr
}

async function pool(items, limit, worker) {
  let idx = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const my = idx++
      await worker(items[my], my)
    }
  })
  await Promise.all(runners)
}

async function saveJson(rel, obj) {
  const p = join(DATA, rel)
  await mkdir(dirname(p), { recursive: true })
  await writeFile(p, JSON.stringify(obj), 'utf8')
  return p
}

async function downloadFonts() {
  await mkdir(FONTS_DIR, { recursive: true })
  await pool(FONTS, 4, async (f) => {
    const p = join(FONTS_DIR, f.out)
    if (await exists(p)) {
      console.log(`  font skip ${f.out}`)
      return
    }
    let lastErr
    for (let i = 0; i < 4; i++) {
      try {
        const res = await fetch(f.url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const buf = Buffer.from(await res.arrayBuffer())
        if (buf.length < 2000) throw new Error('too small')
        await writeFile(p, buf)
        console.log(`  font ok ${f.out} ${(buf.length / 1024).toFixed(0)}KB`)
        return
      } catch (e) {
        lastErr = e
        await new Promise((r) => setTimeout(r, 700 * (i + 1)))
      }
    }
    console.log(`  font FAIL ${f.out}: ${lastErr?.message}`)
  })
}

async function fetchQuran() {
  const out = join(DATA, 'quran.json')
  if (await exists(out)) {
    console.log('quran: cached')
    return JSON.parse(await readFile(out, 'utf8'))
  }
  console.log('quran: fetching…')
  const json = await getJson('https://api.alquran.cloud/v1/quran/quran-uthmani')
  if (json.code !== 200) throw new Error('quran api failed')
  const surahs = json.data.surahs.map((s) => ({
    number: s.number,
    name: s.name,
    englishName: s.englishName,
    englishNameTranslation: s.englishNameTranslation,
    numberOfAyahs: s.numberOfAyahs,
    revelationType: s.revelationType,
    ayahs: s.ayahs.map((a) => ({ n: a.numberInSurah, text: a.text })),
  }))
  const totalAyahs = surahs.reduce((a, s) => a + s.numberOfAyahs, 0)
  await saveJson('quran.json', { totalAyahs, surahs })
  console.log(`quran: ${surahs.length} surahs, ${totalAyahs} ayahs`)
  return { totalAyahs, surahs }
}

async function fetchTafsir(t) {
  const out = join(DATA, `tafsir-${t.slug}.json`)
  if (await exists(out)) {
    console.log(`tafsir ${t.slug}: cached`)
    return
  }
  console.log(`tafsir ${t.slug}: fetching 114 surahs…`)
  const bySurah = {}
  let done = 0
  await pool(
    Array.from({ length: 114 }, (_, i) => i + 1),
    6,
    async (n) => {
      const json = await getJson(`https://api.alquran.cloud/v1/surah/${n}/${t.id}`)
      if (json.code !== 200) throw new Error(`${t.id} surah ${n} failed`)
      bySurah[n] = json.data.ayahs.map((a) => a.text)
      done++
      if (done % 20 === 0) console.log(`  ${t.slug}: ${done}/114`)
    },
  )
  await saveJson(`tafsir-${t.slug}.json`, bySurah)
  console.log(`tafsir ${t.slug}: done`)
}

async function main() {
  await mkdir(DATA, { recursive: true })
  const started = Date.now()
  await downloadFonts()
  const quran = await fetchQuran()
  for (const t of TAFSIRS) {
    try {
      await fetchTafsir(t)
    } catch (e) {
      console.log(`tafsir ${t.slug} FAILED: ${e.message}`)
    }
  }
  // metadata: index of surahs for fast list rendering
  await saveJson(
    'surahs.json',
    quran.surahs.map(({ ayahs, ...rest }) => rest),
  )
  console.log(`ALL DONE in ${((Date.now() - started) / 1000).toFixed(1)}s`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
