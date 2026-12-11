import { readFileSync } from 'node:fs'
import { getSearchIndex, searchQuran } from '../src/lib/search.ts'

const q = JSON.parse(readFileSync('public/data/quran.json', 'utf8'))
const idx = getSearchIndex(q)
console.log('index size:', idx.length)

const queries = ['يوم القيامة', 'القيامة', 'الرحمن', 'صبر', 'العالمين', 'إنه', 'صَبْر']
let fail = 0
for (const qy of queries) {
  const r = searchQuran(idx, qy)
  const ok = r.length > 0
  if (!ok) fail++
  console.log(`${ok ? 'PASS' : 'FAIL'} [${qy}]: ${r.length} hits`)
  if (r[0]) {
    const flat = r[0].parts.map((p) => (p.hit ? `<<${p.text}>>` : p.text)).join('')
    console.log('  first:', JSON.stringify(flat.slice(0, 80)))
  }
}
console.log(fail === 0 ? 'ALL PASS' : `${fail} FAILED`)
