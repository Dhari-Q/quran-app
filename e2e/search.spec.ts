import { expect, test } from '@playwright/test'

test.describe('search', () => {
  test('searches the Quran text and opens the ayah in the reader', async ({ page }) => {
    await page.goto('search')
    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('الرحمن')

    const hits = page.locator('.hit-card')
    await expect(hits.first()).toBeVisible()
    const count = await hits.count()
    expect(count).toBeGreaterThan(10)

    const href = await hits.first().getAttribute('href')
    expect(href).toMatch(/\/surah\/\d+\?a=\d+$/)
    await hits.first().click()
    await expect(page).toHaveURL(/\/surah\/\d+\?a=\d+$/)
    await expect(page.locator('.ayah.active')).toHaveCount(1)
  })

  test('searches inside tafsir books and links to the tafsir panel', async ({ page }) => {
    test.setTimeout(150_000)
    await page.goto('search')
    await page.getByRole('tab', { name: 'التفسير', exact: true }).click()
    const picker = page.locator('.search-tafsir-select select')
    await expect(picker.locator('optgroup')).toHaveCount(2)
    await expect(picker.locator('option')).toHaveCount(16)
    await picker.selectOption('muyassar')

    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('التقوى')

    const hits = page.locator('.hit-card')
    await expect(hits.first()).toBeVisible({ timeout: 60_000 })
    await expect(hits.first()).toContainText('الميسر')
    expect(await hits.count()).toBeGreaterThan(5)

    // picking a split tafsir loads its 114 files with progress and re-indexes
    await picker.selectOption('qurtubi')
    await expect(hits.first()).toContainText('الجامع لأحكام القرآن', { timeout: 90_000 })
    await expect(page.locator('.search-count')).not.toBeEmpty()

    const href = await hits.first().getAttribute('href')
    expect(href).toMatch(/\/surah\/\d+\?a=\d+&tafsir=1$/)

    await hits.first().click()
    await expect(page).toHaveURL(/\?a=\d+&tafsir=1$/)
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    await expect(panel.locator('.tafsir-picker').first()).toHaveValue('qurtubi')
    await expect(panel.locator('.tafsir-text')).not.toBeEmpty()
  })

  test('searches a translated tafsir in English with LTR results', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('search')
    await page.getByRole('tab', { name: 'التفسير', exact: true }).click()
    await page.locator('.search-tafsir-select select').selectOption('mukhtasar-en')

    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('mercy')

    const hits = page.locator('.hit-card')
    await expect(hits.first()).toBeVisible({ timeout: 60_000 })
    await expect(hits.first()).toContainText('English')
    await expect(hits.first().locator('.hit-text')).toHaveAttribute('dir', 'ltr')
    expect(await hits.count()).toBeGreaterThan(5)

    const href = await hits.first().getAttribute('href')
    expect(href).toMatch(/\/surah\/\d+\?a=\d+&tafsir=1$/)
    await hits.first().click()
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    await expect(panel.locator('.tafsir-picker').first()).toHaveValue('mukhtasar-en')
    await expect(panel.locator('.tafsir-text')).toHaveAttribute('dir', 'ltr')
    await expect(panel.locator('.tafsir-text')).not.toBeEmpty()
  })

  test('searches translations of the meanings and opens the ayah with that translation', async ({ page }) => {
    await page.goto('search')
    await page.getByRole('tab', { name: 'الترجمة', exact: true }).click()

    const picker = page.locator('.search-tafsirs button')
    await expect(picker).toHaveCount(10)
    await picker.filter({ hasText: 'English' }).click()

    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('mercy')

    const hits = page.locator('.hit-card')
    await expect(hits.first()).toBeVisible()
    await expect(hits.first()).toContainText('Saheeh International')
    await expect(hits.first().locator('mark').first()).toContainText(/merc/i)
    expect(await hits.count()).toBeGreaterThan(10)

    const href = await hits.first().getAttribute('href')
    expect(href).toMatch(/\/surah\/\d+\?a=\d+&translation=en-sahih$/)

    await hits.first().click()
    await expect(page).toHaveURL(/\?a=\d+&translation=en-sahih$/)
    await expect(page.locator('.ayah.active')).toHaveCount(1)
    const activeTrans = page.locator('.ayah.active .ayah-trans')
    await expect(activeTrans).toBeVisible()
    await expect(activeTrans).toContainText(/merc/i)
  })

  test('searches across all translations and attributes each hit', async ({ page }) => {
    test.setTimeout(150_000)
    await page.goto('search')
    await page.getByRole('tab', { name: 'الترجمة', exact: true }).click()
    await page.locator('.search-tafsirs button').filter({ hasText: 'جميع الترجمات' }).click()

    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('Allah')

    const hits = page.locator('.hit-card')
    await expect(hits.first()).toBeVisible({ timeout: 90_000 })
    // hits across multiple translations carry their own attribution and match the query
    await expect(page.locator('.hit-card .hit-src').filter({ hasText: 'Saheeh International' }).first()).toBeVisible()
    await expect(
      page
        .locator('.hit-card .hit-src')
        .filter({ hasText: /Kemenag|Hamidullah|Diyanet|Basmeih/ })
        .first(),
    ).toBeVisible()
    expect(await hits.count()).toBeGreaterThan(20)
    const href = await hits.first().getAttribute('href')
    expect(href).toMatch(/\/surah\/\d+\?a=\d+&translation=[a-z]{2}-[a-z]+$/)

    await hits.first().click()
    await expect(page.locator('.ayah.active')).toHaveCount(1)
    await expect(page.locator('.ayah.active .ayah-trans')).toBeVisible()
  })

  test('shows a hint for a single-character query', async ({ page }) => {
    await page.goto('search')
    const input = page.locator('.search-wrap input[type="search"]')
    await input.fill('ق')
    await expect(page.locator('.empty')).toBeVisible()
    await expect(page.locator('.hit-card')).toHaveCount(0)
  })

  test('shows recent searches and a resume shortcut in the empty state', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('quran.recentSearch.v1', JSON.stringify(['الرحمن', 'الكهف']))
      localStorage.setItem('quran.last.v1', JSON.stringify({ surah: 2, ayah: 255 }))
      localStorage.setItem('quran.page.v1', '42')
    })
    await page.goto('search')
    await expect(page.locator('.search-field .search-icon')).toBeVisible()
    const recent = page.locator('.recent-searches')
    await expect(recent).toBeVisible()
    await expect(recent.locator('.recent-chip')).toHaveCount(2)

    await recent.locator('.recent-chip').first().click()
    const input = page.locator('.search-wrap input[type="search"]')
    await expect(input).toHaveValue('الرحمن')
    await expect(page.locator('.hit-card').first()).toBeVisible()
    await page.locator('.search-clear').click()
    await expect(input).toHaveValue('')

    const resume = page.locator('.resume-shortcut')
    await expect(resume).toBeVisible()
    await expect(resume.locator('.resume-shortcut-link')).toHaveAttribute('href', /\/surah\/2\?a=255$/)
    await expect(resume.locator('.resume-shortcut-info')).toContainText('٢٥٥')
    await expect(resume.locator('.resume-shortcut-page')).toHaveAttribute('href', /\/page\/42$/)

    await recent.locator('.recent-clear').click()
    await expect(page.locator('.recent-searches')).toHaveCount(0)
    await expect(page.locator('.resume-shortcut')).toBeVisible()
  })
})
