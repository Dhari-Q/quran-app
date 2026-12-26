import type { PagesData } from '../types'

export interface JuzInfo {
  n: number
  startPage: number
  endPage: number
  firstSurah: number
  firstAyah: number
  lastSurah: number
  lastAyah: number
}

/** فهرس الأجزاء الثلاثين (١..٣٠) مشتقاً من صفحات المصحف القياسي (٦٠٤) */
export function getJuzList(pages: PagesData): JuzInfo[] {
  const byJuz = new Map<number, JuzInfo>()
  for (const p of pages.pages) {
    if (!p.ayahs.length) continue
    const [fs, fa] = p.ayahs[0]
    const [ls, la] = p.ayahs[p.ayahs.length - 1]
    const cur = byJuz.get(p.juz)
    if (!cur) {
      byJuz.set(p.juz, {
        n: p.juz,
        startPage: p.n,
        endPage: p.n,
        firstSurah: fs,
        firstAyah: fa,
        lastSurah: ls,
        lastAyah: la,
      })
      continue
    }
    if (p.n < cur.startPage) {
      cur.startPage = p.n
      cur.firstSurah = fs
      cur.firstAyah = fa
    }
    if (p.n > cur.endPage) {
      cur.endPage = p.n
      cur.lastSurah = ls
      cur.lastAyah = la
    }
  }
  return [...byJuz.values()].sort((a, b) => a.n - b.n)
}

/** رقم الصفحة التي يبدأ فيها الجزء */
export function juzStartPage(pages: PagesData, juz: number): number | null {
  return pages.pages.find((p) => p.juz === juz)?.n ?? null
}
