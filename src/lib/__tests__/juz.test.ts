import { describe, expect, it } from 'vitest'
import { getJuzList, juzStartPage } from '../juz'
import type { PagesData } from '../../types'

const pages: PagesData = {
  count: 5,
  spanning: 0,
  pages: [
    {
      n: 1,
      juz: 1,
      first: 1001,
      last: 1007,
      ayahs: [
        [1, 1],
        [1, 7],
      ],
    },
    {
      n: 2,
      juz: 1,
      first: 2001,
      last: 2005,
      ayahs: [
        [2, 1],
        [2, 5],
      ],
    },
    {
      n: 3,
      juz: 2,
      first: 2142,
      last: 2252,
      ayahs: [
        [2, 142],
        [2, 252],
      ],
    },
    {
      n: 4,
      juz: 2,
      first: 2253,
      last: 2256,
      ayahs: [
        [2, 253],
        [2, 256],
      ],
    },
    {
      n: 5,
      juz: 3,
      first: 2257,
      last: 2260,
      ayahs: [
        [2, 257],
        [2, 260],
      ],
    },
  ],
}

describe('juz index', () => {
  it('groups pages into juz with start/end ayah and page bounds', () => {
    const list = getJuzList(pages)
    expect(list.map((j) => j.n)).toEqual([1, 2, 3])
    expect(list[0]).toMatchObject({
      startPage: 1,
      endPage: 2,
      firstSurah: 1,
      firstAyah: 1,
      lastSurah: 2,
      lastAyah: 5,
    })
    expect(list[1]).toMatchObject({
      startPage: 3,
      endPage: 4,
      firstSurah: 2,
      firstAyah: 142,
      lastSurah: 2,
      lastAyah: 256,
    })
    expect(list[2]).toMatchObject({ startPage: 5, endPage: 5 })
  })

  it('finds the start page of a juz', () => {
    expect(juzStartPage(pages, 2)).toBe(3)
    expect(juzStartPage(pages, 30)).toBeNull()
  })

  it('ignores pages without ayahs', () => {
    const list = getJuzList({ count: 1, spanning: 0, pages: [{ n: 1, juz: 1, first: 0, last: 0, ayahs: [] }] })
    expect(list).toEqual([])
  })
})
