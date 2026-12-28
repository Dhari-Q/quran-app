import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const noHorizontalOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
}

test.describe('responsive layout', () => {
  test('home, reader and tafsir fit the viewport without horizontal overflow', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('.surah-card')).toHaveCount(114)
    await noHorizontalOverflow(page)

    await page.goto('surah/1')
    await expect(page.locator('.ayah')).toHaveCount(7)
    await page.locator('.ayah[data-ayah="1"]').click()
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    await expect(panel.locator('.tafsir-text')).not.toBeEmpty()
    await noHorizontalOverflow(page)

    // translated tafsir (LTR) inside the same panel
    const picker = panel.locator('.tafsir-picker').first()
    await picker.selectOption('mukhtasar-en')
    await expect(panel.locator('.tafsir-text')).toHaveAttribute('dir', 'ltr', { timeout: 30_000 })
    await expect(panel.locator('.tafsir-text')).toContainText('I begin by calling on Allah')
    await noHorizontalOverflow(page)
    await panel.locator('.tafsir-close').click()
    await expect(panel).not.toHaveClass(/open/)

    // the ☰ menu keeps secondary options out of the reading surface
    await page.locator('.reader-head .menu-btn').click()
    await expect(page.locator('.reader-head .menu-pop')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.reader-head .menu-pop')).toHaveCount(0)
  })

  test('language picker lists all 8 UI languages and switches layout direction', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('.surah-card')).toHaveCount(114)
    await page.locator('.lang-btn').click()
    const options = page.locator('.lang-pop [role="menuitemradio"]')
    await expect(options).toHaveCount(8)
    await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'English' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await noHorizontalOverflow(page)
    await page.locator('.lang-btn').click()
    await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'العربية' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  })
})

test.describe('accessibility (axe, WCAG 2 A/AA)', () => {
  const pages: Array<[string, string]> = [
    ['./', 'home'],
    ['surah/1', 'reader'],
    ['search', 'search'],
    ['sources', 'sources'],
    ['prayer', 'prayer'],
  ]
  for (const [path, name] of pages) {
    test(`${name} page has no critical or serious violations`, async ({ page }) => {
      await page.goto(path)
      if (name === 'home') await expect(page.locator('.surah-card')).toHaveCount(114)
      if (name === 'reader') await expect(page.locator('.ayah')).toHaveCount(7)
      if (name === 'search') await expect(page.locator('.search-wrap input')).toBeVisible()
      if (name === 'sources') await expect(page.locator('.source-card')).toHaveCount(10)
      if (name === 'prayer') await expect(page.locator('.feature-head h2')).toBeVisible()
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      const serious = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
      expect(
        serious.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.help}`),
        JSON.stringify(serious, null, 2),
      ).toEqual([])
    })
  }
})

test.describe('offline PWA', () => {
  test.use({ serviceWorkers: 'allow' })

  test('installs the service worker and reloads the mushaf while offline', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'offline cache assertion is exercised on Chromium')
    test.setTimeout(120_000)
    await page.goto('./')
    await expect(page.locator('.surah-card')).toHaveCount(114)
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    // wait until the data file is stored in the data cache by staleWhileRevalidate
    await page.waitForFunction(async () => {
      const keys = await caches.keys()
      if (!keys.some((k) => k.endsWith('-data'))) return false
      const cache = await caches.open(keys.find((k) => k.endsWith('-data'))!)
      return Boolean(await cache.match(new URL('data/quran.json', document.baseURI).href))
    })

    await context.setOffline(true)
    try {
      await page.reload()
      await expect(page.locator('.surah-card')).toHaveCount(114, { timeout: 30_000 })
      await page.goto('surah/1')
      await expect(page.locator('.ayah')).toHaveCount(7, { timeout: 30_000 })
    } finally {
      await context.setOffline(false)
    }
  })
})
