/* جلب بيانات صفحات المصحف القياسي (٦٠٤ صفحات) وبناء pages.json */
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'data', 'pages.json')
const CACHE = join(ROOT, '.pagecache')

if (existsSync(OUT) && !process.argv.includes('--force')) {
  console.log('pages.json exists — use --force to rebuild')
  process.exit(0)
}
mkdirSync(CACHE, { recursive: true })

async function getPage(n) {
  const c = join(CACHE, `${n}.json`)
  if (existsSync(c)) return JSON.parse(readFileSync(c, 'utf8'))
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(`https://api.alquran.cloud/v1/page/${n}/quran-uthmani`)
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const j = await r.json()
      writeFileSync(c, JSON.stringify(j))
      return j
    } catch (e) {
      if (attempt === 3) throw e
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
    }
  }
}

const pages = []
let spanning = 0
const BATCH = 8

for (let start = 1; start <= 604; start += BATCH) {
  const nums = []
  for (let n = start; n < Math.min(start + BATCH, 605); n++) nums.push(n)
  const results = await Promise.all(nums.map((n) => getPage(n)))
  results.forEach((j, i) => {
    const n = nums[i]
    const d = j.data
    if (!d) throw new Error(`page ${n} missing`)
    const ayahs = d.ayahs.map((a) => [a.surah.number, a.numberInSurah])
    const last = ayahs[ayahs.length - 1]
    const first = ayahs[0]
    pages.push({
      n,
      juz: d.ayahs[0].juz,
      first: first[0] * 1000 + first[1],
      last: last[0] * 1000 + last[1],
      ayahs,
    })
    if (start === 1) process.stdout.write('.')
  })
  process.stdout.write(` ${nums[nums.length - 1]}\n`)
}

/* فحص الحدود: آية ممتدة بين صفحتين؟ فجوة؟ */
for (let i = 0; i < pages.length - 1; i++) {
  const a = pages[i]
  const b = pages[i + 1]
  if (b.first === a.last) {
    spanning++
    console.log(`SPAN page ${a.n}->${b.n}: ${Math.floor(a.last / 1000)}:${a.last % 1000}`)
  } else if (b.first !== a.last + 1) {
    console.log(`GAP  page ${a.n}->${b.n}: ${a.last} -> ${b.first}`)
  }
}

/* فحوصات مطابقة مع المصحف القياسي */
const p42 = pages[41]
const hasKursi = p42.ayahs.some(([s, n]) => s === 2 && n === 255)
console.log(`\npage 42 contains Ayat al-Kursi (2:255): ${hasKursi} (juz=${p42.juz})`)
const p562 = pages[561]
console.log(
  `page 562 first ayah: ${Math.floor(p562.first / 1000)}:${p562.first % 1000} (juz ${p562.juz}) — جزء 30 يبدأ عادة بـ78:1`,
)
const p1 = pages[0]
console.log(`page 1: ${p1.ayahs.length} ayahs (${p1.ayahs[0].join(':')}..${p1.last % 1000}) — الفاتحة فقط؟`)

const out = { count: pages.length, spanning, pages }
writeFileSync(OUT, JSON.stringify(out))
console.log(`\nWROTE ${OUT} (${(JSON.stringify(out).length / 1024).toFixed(0)}KB) spanning=${spanning}`)
