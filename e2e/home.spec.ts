import { expect, test } from '@playwright/test'

test.describe('home page', () => {
  test('lists all 114 surahs and filters them by text and length', async ({ page }) => {
    await page.goto('./')
    const cards = page.locator('.surah-card')
    await expect(cards).toHaveCount(114)

    const search = page.locator('.search-wrap input[type="search"]').first()
    await search.fill('الكهف')
    await expect(cards).toHaveCount(1)
    await expect(cards.first()).toContainText('Al-Kahf')

    await search.fill('')
    await expect(cards).toHaveCount(114)

    await page.locator('.filter-bar .chip').nth(3).click()
    const shortCount = await cards.count()
    expect(shortCount).toBeGreaterThan(0)
    expect(shortCount).toBeLessThan(114)
  })

  test('☰ menu opens, closes on Escape, and navigates to sources', async ({ page }) => {
    await page.goto('./')
    const menuBtn = page.locator('.topbar .menu-btn')
    await menuBtn.click()
    const pop = page.locator('.topbar .menu-pop')
    await expect(pop).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(pop).toHaveCount(0)

    await menuBtn.click()
    await pop.getByRole('link', { name: /المصادر والتراخيص/ }).click()
    await expect(page).toHaveURL(/\/sources$/)
    await expect(page.locator('.sources-page h2')).toContainText('المصادر والتراخيص')
  })

  test('cycles UI through English and Bengali (LTR) and back to Arabic, keeping Arabic surah names', async ({
    page,
  }) => {
    await page.goto('./')
    await page.locator('.lang-btn').click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('.hero h1')).toHaveText('The Noble Quran')

    await page.locator('.lang-btn').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText('আল-কুরআনুল কারীম')

    await page.goto('surah/1')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')
    await expect(page.locator('.ayah-trans')).toHaveCount(0)

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')

    await page.locator('.lang-btn').click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')
  })
})
