import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { isWordHidden, karaokeText, nextHideMode, renderWords, wordToToken, type HideMode } from '../karaoke'

describe('wordToToken', () => {
  it('maps 1-based word numbers to token indexes', () => {
    expect(wordToToken('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ', 1)).toBe(0)
    expect(wordToToken('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ', 2)).toBe(1)
    expect(wordToToken('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ', 3)).toBe(2)
  })

  it('skips stop marks and out-of-range or invalid numbers', () => {
    expect(wordToToken('قَالَ ۛ يَا ۖ قَوْمِ', 2)).toBe(2)
    expect(wordToToken('قَالَ قَوْمِ', 0)).toBeNull()
    expect(wordToToken('قَالَ قَوْمِ', -1)).toBeNull()
    expect(wordToToken('قَالَ قَوْمِ', Number.NaN)).toBeNull()
    expect(wordToToken('قَالَ قَوْمِ', 5)).toBeNull()
  })
})

describe('hide words mode', () => {
  it('cycles 0 → 1 → 2 → 3 → 0', () => {
    let m: HideMode = 0
    const seen: HideMode[] = []
    for (let i = 0; i < 4; i++) {
      m = nextHideMode(m)
      seen.push(m)
    }
    expect(seen).toEqual([1, 2, 3, 0])
  })

  it('hides nothing when off, everything in mode 3, and deterministically otherwise', () => {
    for (let i = 0; i < 20; i++) {
      expect(isWordHidden('2:255', i, 0)).toBe(false)
      expect(isWordHidden('2:255', i, 3)).toBe(true)
      expect(isWordHidden('2:255', i, 1)).toBe(isWordHidden('2:255', i, 1))
      if (isWordHidden('2:255', i, 1)) expect(isWordHidden('2:255', i, 2)).toBe(true)
    }
    const light = Array.from({ length: 400 }, (_, i) => isWordHidden('2:255', i, 1)).filter(Boolean).length
    const heavy = Array.from({ length: 400 }, (_, i) => isWordHidden('2:255', i, 2)).filter(Boolean).length
    expect(light).toBeGreaterThan(70)
    expect(light).toBeLessThan(130)
    expect(heavy).toBeGreaterThan(170)
    expect(heavy).toBeLessThan(230)
    expect(heavy).toBeGreaterThan(light)
  })

  it('renders hidden words as revealable buttons, except stop marks', () => {
    const html = renderToStaticMarkup(<>{renderWords('قَالَ ۛ يَا قَوْمِ', null, { seed: '2:1', hideMode: 3 })}</>)
    const hidden = html.match(/role="button"/g) ?? []
    expect(hidden).toHaveLength(3)
    expect(html).toContain('aria-label="قَالَ"')
    expect(html).not.toContain('aria-label="ۛ"')
  })

  it('marks the active word in karaoke text', () => {
    const html = renderToStaticMarkup(<>{karaokeText('قَالَ يَا قَوْمِ', 1)}</>)
    expect(html).toContain('class="kw on">يَا<')
    expect(html.match(/class="kw"/g)).toHaveLength(2)
  })
})
