import { expect, test } from '@playwright/test'
import { TRANSLATIONS } from '../src/lib/translations'
import { TAFSIRS } from '../src/lib/tafsirs'
import { RECITERS } from '../src/lib/reciters'

test.describe('sources page', () => {
  test('lists all tafsirs, translations, reciters, licenses and rights holders', async ({ page }) => {
    await page.goto('sources')
    await expect(page.locator('.sources-page h2')).toContainText('حقوق المصادر')
    const sections = page.locator('.source-card')
    await expect(sections).toHaveCount(11)

    await expect(page.locator('.source-card.privacy-card')).toContainText('خصوصيتك محفوظة')

    // resources: first list (tafsirs) has 16 items (5 Arabic + 11 translated), second (translations) has 9
    const lists = page.locator('.source-list')
    await expect(lists.nth(0).locator('li')).toHaveCount(16)
    await expect(lists.nth(0)).toContainText('الجامع لأحكام القرآن')
    await expect(lists.nth(0)).toContainText('التفسير المختصر — English')
    await expect(lists.nth(0)).toContainText('تيسير الكريم الرحمن — اردو')
    await expect(lists.nth(0)).toContainText('QuranEnc')
    await expect(lists.nth(0)).not.toContainText('جامع البيان')
    await expect(lists.nth(0)).not.toContainText('الجلالين')
    await expect(lists.nth(0)).not.toContainText('الوسيط')
    await expect(lists.nth(1).locator('li')).toHaveCount(9)
    await expect(lists.nth(1)).toContainText('Saheeh International')
    await expect(lists.nth(1)).toContainText('ur.jalandhry')
    await expect(lists.nth(1)).toContainText('bn.bengali')

    await expect(page.locator('.sources-page')).toContainText('ماهر المعيقلي')
    await expect(page.locator('.sources-page')).toContainText('ياسر الدوسري')
    await expect(page.locator('.sources-page')).toContainText('سعد الغامدي')
    await expect(page.locator('.sources-page')).toContainText('quranicaudio.com')
    await expect(page.locator('.sources-page')).toContainText('adhan')
    await expect(page.locator('.sources-page a[href="https://github.com/dhariq/quran-app"]')).toHaveCount(1)
    await expect(page.locator('.sources-page')).toContainText('MIT')

    // dedicated rights card with every rights holder in a very small font (attribution only, not a licence)
    const rights = page.locator('.source-card.rights-card')
    await expect(rights).toContainText('أصحاب الحقوق والمصادر')
    await expect(rights).toContainText('Tanzil.net')
    await expect(rights).toContainText('القحطاني')
    await expect(rights).toContainText('Batoul Apps')
    await expect(rights).toContainText('ترخيصاً')
    // names are data-driven from the tafsir, translation and reciter registries (no hand-written drift)
    for (const author of new Set(TAFSIRS.map((tf) => tf.author))) {
      await expect(rights).toContainText(author)
    }
    for (const author of new Set(TRANSLATIONS.map((tr) => tr.author))) {
      await expect(rights).toContainText(author)
    }
    for (const reciter of RECITERS) {
      await expect(rights).toContainText(reciter.name)
    }
    await expect(page.locator('.rights-names > div')).toHaveCount(8)
    const fontSize = await page
      .locator('.rights-names')
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
    expect(fontSize).toBeGreaterThan(8)
    expect(fontSize).toBeLessThan(12)

    await page.reload()
    await expect(sections).toHaveCount(11)
  })
})
