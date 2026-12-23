import { describe, expect, it } from 'vitest'
import { ADHKAR, ADHKAR_CATEGORIES, adhkarOf } from '../adhkar'

describe('adhkar', () => {
  it('has unique ids and positive counts for every item', () => {
    const ids = ADHKAR.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const d of ADHKAR) {
      expect(d.text.trim().length).toBeGreaterThan(3)
      expect(d.source.trim().length).toBeGreaterThan(0)
      expect(Number.isInteger(d.count) && d.count > 0).toBe(true)
    }
  })

  it('offers each category and filters correctly', () => {
    for (const c of ADHKAR_CATEGORIES) {
      const items = adhkarOf(c)
      expect(items.length).toBeGreaterThan(0)
      expect(items.every((d) => d.category === c)).toBe(true)
    }
    expect(ADHKAR.every((d) => ADHKAR_CATEGORIES.includes(d.category))).toBe(true)
    expect(adhkarOf('other').length).toBeGreaterThanOrEqual(15)
  })
})
