import { describe, expect, it } from 'vitest'
import { last7Days, summarizeWird, TOTAL_PAGES } from '../wird'
import type { WirdData } from '../../types'

/** 2026-01-10 ظهراً بالتوقيت المحلي */
const NOW = new Date(2026, 0, 10, 12)
const TODAY = '2026-01-10'
const START = '2026-01-01'

const make = (over: Partial<WirdData> = {}): WirdData => ({ plan: 0, start: START, pages: {}, ...over })
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

describe('summarizeWird without a plan', () => {
  it('targets 4 pages a day and is never "behind"', () => {
    const s = summarizeWird(make({ pages: { [TODAY]: [1, 2] } }), NOW)
    expect(s.active).toBe(false)
    expect(s.targetPerDay).toBe(4)
    expect(s.todayRead).toBe(2)
    expect(s.doneToday).toBe(false)
    expect(s.behind).toBe(false)
    expect(s.behindBy).toBe(0)
    expect(s.dayNumber).toBe(10)
    expect(s.daysLeft).toBe(0)
    expect(s.nextPage).toBe(3)
    expect(s.totalRead).toBe(2)
    expect(s.pagesRemaining).toBe(TOTAL_PAGES - 2)
  })

  it('marks the day done when 4 pages are read', () => {
    const s = summarizeWird(make({ pages: { [TODAY]: [1, 2, 3, 4] } }), NOW)
    expect(s.doneToday).toBe(true)
  })
})

describe('summarizeWird with a khatma plan', () => {
  it('computes the daily target for 30/60/90-day plans', () => {
    expect(summarizeWird(make({ plan: 30 }), NOW).targetPerDay).toBe(Math.ceil(604 / 30))
    expect(summarizeWird(make({ plan: 60 }), NOW).targetPerDay).toBe(Math.ceil(604 / 60))
    expect(summarizeWird(make({ plan: 90 }), NOW).targetPerDay).toBe(Math.ceil(604 / 90))
  })

  it('is not behind on day 1, but counts expected pages of completed days afterwards', () => {
    const day1 = summarizeWird(make({ plan: 30 }), new Date(2026, 0, 1, 12))
    expect(day1.dayNumber).toBe(1)
    expect(day1.behind).toBe(false)
    expect(day1.behindBy).toBe(0)
    expect(day1.daysLeft).toBe(29)

    const target = Math.ceil(TOTAL_PAGES / 30) // 21
    const behind = summarizeWird(make({ plan: 30, pages: { [START]: range(1, 21) } }), NOW)
    expect(behind.dayNumber).toBe(10)
    expect(behind.totalRead).toBe(21)
    expect(behind.behind).toBe(true)
    expect(behind.behindBy).toBe(target * 9 - 21)
    expect(behind.daysLeft).toBe(20)
    expect(behind.nextPage).toBe(22)
  })

  it('does not count pages read before the plan start', () => {
    const s = summarizeWird(
      make({
        plan: 60,
        pages: { '2025-12-31': range(1, 50), [START]: range(1, 5) },
      }),
      NOW,
    )
    expect(s.totalRead).toBe(5)
    expect(s.nextPage).toBe(6)
  })

  it('reaches 100% when all 604 pages are read', () => {
    const pages: Record<string, number[]> = { [START]: range(1, 302), [TODAY]: range(303, TOTAL_PAGES) }
    const s = summarizeWird(make({ plan: 30, pages }), NOW)
    expect(s.totalRead).toBe(TOTAL_PAGES)
    expect(s.pagesRemaining).toBe(0)
    expect(s.percent).toBe(100)
    expect(s.nextPage).toBe(TOTAL_PAGES)
    expect(s.behind).toBe(false)
  })
})

describe('last7Days', () => {
  it('returns seven days ending today, oldest first, with counts', () => {
    const w = make({ pages: { [TODAY]: [1, 2, 3], '2026-01-09': [5] } })
    const stats = last7Days(w, 'en-US', NOW)
    expect(stats).toHaveLength(7)
    expect(stats.map((s) => s.key)).toEqual([
      '2026-01-04',
      '2026-01-05',
      '2026-01-06',
      '2026-01-07',
      '2026-01-08',
      '2026-01-09',
      '2026-01-10',
    ])
    expect(stats.at(-1)?.count).toBe(3)
    expect(stats.at(-2)?.count).toBe(1)
    expect(stats[0].label.length).toBeGreaterThan(0)
  })
})
