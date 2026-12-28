import { expect, test } from '@playwright/test'

test.describe('sources page', () => {
  test('lists all tafsirs, translations, reciters and licenses', async ({ page }) => {
    await page.goto('sources')
    await expect(page.locator('.sources-page h2')).toContainText('المصادر والتراخيص')
    const sections = page.locator('.source-card')
    await expect(sections).toHaveCount(10)

    await expect(page.locator('.source-card.privacy-card')).toContainText('خصوصيتك محفوظة')

    // resources: first list (tafsirs) has 19 items (8 Arabic + 11 translated), second (translations) has 9
    const lists = page.locator('.source-list')
    await expect(lists.nth(0).locator('li')).toHaveCount(19)
    await expect(lists.nth(0)).toContainText('جامع البيان')
    await expect(lists.nth(0)).toContainText('الجامع لأحكام القرآن')
    await expect(lists.nth(0)).toContainText('التفسير المختصر — English')
    await expect(lists.nth(0)).toContainText('تيسير الكريم الرحمن — اردو')
    await expect(lists.nth(0)).toContainText('QuranEnc')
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

    await page.reload()
    await expect(sections).toHaveCount(10)
  })
})
