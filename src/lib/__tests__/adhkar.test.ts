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
    expect(adhkarOf('other')).toHaveLength(28)
  })

  it('keeps the audited Hisn al-Muslim takhrij, counts and wording', () => {
    const byId = Object.fromEntries(ADHKAR.map((d) => [d.id, d]))
    for (const id of ['m10', 'e10']) {
      expect(byId[id].source).toBe('مسلم ٢٦٩٢')
      expect(byId[id].count).toBe(100)
    }
    for (const id of ['m09', 'e09']) {
      expect(byId[id].source).toContain('مسلم ١٨٨٤')
      expect(byId[id].source).toContain('أبو داود ١٥٢٩')
      expect(byId[id].source).toContain('الترمذي ٣٣٨٩')
      expect(byId[id].note).toContain('وجبت له الجنة')
    }
    for (const id of ['m11', 'e11']) {
      expect(byId[id].source).toContain('أبو داود ٥٠٧٧')
      expect(byId[id].source).toContain('ابن ماجه ٣٨٦٧')
      expect(byId[id].count).toBe(10)
    }
    expect(byId.m12.count).toBe(3)
    expect(byId.m12.source).toBe('أبو داود ٥٠٩٠ · حسّنه الألباني')
    expect(byId.m12.text).toContain('عَذَابِ الْقَبْرِ')
    expect(byId.e12.source).toContain('الترمذي ٣٦٠٤')
    expect(byId.e12.source).toContain('مسلم ٢٧٠٩')

    // Expanded Hisn al-Muslim everyday adhkar (o18–o28)
    expect(byId.o18.source).toContain('الترمذي ٣٤٢٨')
    expect(byId.o18.source).toContain('ابن ماجه ٢٢٣٥')
    expect(byId.o18.text).toContain('بِيَدِهِ الْخَيْرُ')
    expect(byId.o19.source).toContain('أبو داود ٤٠٢٣')
    expect(byId.o19.text).toContain('كَسَانِي هَذَا الثَّوْبَ')
    expect(byId.o20.source).toContain('مسلم ٢٣٤')
    expect(byId.o20.source).toContain('الترمذي ٥٥')
    expect(byId.o20.text).toContain('وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ')
    expect(byId.o21.source).toContain('ابن ماجه ٣٨٥٠')
    expect(byId.o21.text).toBe('اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي')
    expect(byId.o22.source).toContain('أبو داود ٢٣٥٧')
    expect(byId.o22.text).toContain('ذَهَبَ الظَّمَأُ')
    for (const id of ['o23', 'o24', 'o25']) {
      expect(byId[id].source).toBe('البخاري ٦٢٢٤')
      expect(byId[id].count).toBe(1)
    }
    expect(byId.o23.text).toBe('الْحَمْدُ لِلَّهِ')
    expect(byId.o24.text).toBe('يَرْحَمُكَ اللَّهُ')
    expect(byId.o25.text).toBe('يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ')
    expect(byId.o26.source).toBe('مسلم ٩٧٥')
    expect(byId.o26.text).toContain('أَهْلَ الدِّيَارِ')
    expect(byId.o27.source).toBe('مسلم ٢٧٠٨')
    expect(byId.o27.count).toBe(1)
    expect(byId.o28.source).toBe('البخاري ١١٦٦')
    expect(byId.o28.text).toContain('أَسْتَخِيرُكَ بِعِلْمِكَ')
    expect(ADHKAR).toHaveLength(76)
  })
})
