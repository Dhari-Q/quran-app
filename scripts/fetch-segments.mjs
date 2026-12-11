/**
 * جلب توقيتات الكلمات (segments) لكل قارئ وسورة من واجهة QDC الخاصة بقرآن.كوم.
 *
 * الإخراج: public/data/seg/{slug}/{chapter}.json
 * الصيغة:   { "u": "<audio_url>",
 *             "v": [ [fromMs, toMs, [[wordNo, startMs, endMs], ...]], ... ] }
 *           حيث v مرتّب حرفاً بحرف بترتيب الآيات (الفهرس 0 = الآية 1).
 *
 * الاستخدام: node scripts/fetch-segments.mjs
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_ROOT = path.join(ROOT, 'public', 'data', 'seg')

/** القارئون الستة: slug = اسم المجلد في المخرجات، id = معرّف QDC */
const RECITERS = [
  { slug: 'alafasy', id: 7, folder: 'mishari_al_afasy' },
  { slug: 'abdulbasit', id: 2, folder: 'abdul_baset' },
  { slug: 'husary', id: 6, folder: 'khalil_al_husary' },
  { slug: 'minshawi', id: 9, folder: 'siddiq_minshawi' },
  { slug: 'sudais', id: 3, folder: 'abdurrahmaan_as_sudais' },
  { slug: 'shaatree', id: 4, folder: 'abu_bakr_shatri' },
]

const EXPECT_AUDIO = (folder, ch) =>
  `https://download.quranicaudio.com/qdc/${folder}/murattal/${ch}.mp3`

const HEADERS = {
  referer: 'https://quran.com/',
  origin: 'https://quran.com',
  accept: 'application/json',
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchJson(url, tries = 3) {
  let lastErr
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (e) {
      lastErr = e
      await sleep(400 * (i + 1))
    }
  }
  throw lastErr
}

const quran = JSON.parse(await readFile(path.join(ROOT, 'public', 'data', 'quran.json'), 'utf8'))
const expectedAyahs = quran.surahs.map((s) => s.numberOfAyahs)
if (expectedAyahs.length !== 114) throw new Error(`unexpected surah count ${expectedAyahs.length}`)

const problems = []
let totalBytes = 0
let done = 0
const total = RECITERS.length * 114

async function fetchChapter(reciter, ch) {
  const api = `https://quran.com/api/proxy/content/api/qdc/audio/reciters/${reciter.id}/audio_files?chapter=${ch}&segments=true`
  const j = await fetchJson(api)
  const af = j.audio_files && j.audio_files[0]
  if (!af) throw new Error('missing audio_files')
  if (af.audio_url !== EXPECT_AUDIO(reciter.folder, ch)) {
    problems.push(`${reciter.slug} ch${ch}: audio_url mismatch -> ${af.audio_url}`)
  }
  const vt = [...(af.verse_timings || [])].sort(
    (a, b) => Number(a.verse_key.split(':')[1]) - Number(b.verse_key.split(':')[1]),
  )
  const want = expectedAyahs[ch - 1]
  if (vt.length !== want) throw new Error(`verse_timings ${vt.length} != ${want}`)
  for (let i = 0; i < vt.length; i++) {
    if (Number(vt[i].verse_key.split(':')[1]) !== i + 1) {
      throw new Error(`bad verse order at ${vt[i].verse_key}`)
    }
  }
  const payload = {
    u: af.audio_url,
    v: vt.map((x) => [x.timestamp_from, x.timestamp_to, x.segments || []]),
  }
  const dir = path.join(OUT_ROOT, reciter.slug)
  await mkdir(dir, { recursive: true })
  const file = path.join(dir, `${ch}.json`)
  const json = JSON.stringify(payload)
  await writeFile(file, json, 'utf8')
  return Buffer.byteLength(json)
}

async function worker(reciter, queue) {
  for (;;) {
    const ch = queue.pop()
    if (ch == null) return
    try {
      const bytes = await fetchChapter(reciter, ch)
      totalBytes += bytes
    } catch (e) {
      problems.push(`${reciter.slug} ch${ch}: ${e.message}`)
    }
    done++
    if (done % 48 === 0 || done === total) {
      process.stdout.write(`progress ${done}/${total} (${(totalBytes / 1048576).toFixed(1)} MB)\n`)
    }
  }
}

const t0 = Date.now()
for (const reciter of RECITERS) {
  const queue = Array.from({ length: 114 }, (_, i) => 114 - i) // يبدأ من 1
  await Promise.all(Array.from({ length: 6 }, () => worker(reciter, queue)))
  process.stdout.write(`done: ${reciter.slug}\n`)
}

const secs = ((Date.now() - t0) / 1000).toFixed(1)
process.stdout.write(`\nALL DONE in ${secs}s, ${(totalBytes / 1048576).toFixed(1)} MB, ${done} files\n`)
if (problems.length) {
  process.stdout.write(`PROBLEMS (${problems.length}):\n`)
  for (const p of problems) process.stdout.write(`  - ${p}\n`)
  process.exitCode = 1
}
