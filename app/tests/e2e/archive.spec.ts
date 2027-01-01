import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('the archive and Daily preview stay within three New York dates', async ({ page }) => {
  const editions = ['2026-12-31', '2026-12-30', '2026-12-29', '2026-12-28']
    .map(date => ({ date, title: date, genre: 'Logic', difficulty: 1 }))
  const snapshot = {
    calendar: { today: '2026-12-31', editions },
    edition: { ...editions[0], prompt: ['A test puzzle'], hints: [], inputLabel: 'Answer' },
  }
  const shell = await readFile('src/lib/daily/shell.html', 'utf8')
  await page.clock.install({ time: new Date('2027-01-01T04:59:30Z') })
  await page.route('/', route => route.fulfill({
    contentType: 'text/html', body: shell.replace('{{snapshot}}', JSON.stringify(snapshot)),
  }))
  // No January 1 puzzle. December 29 must still drop out at New York midnight.
  await page.route('/api/editions', route => route.fulfill({
    json: { today: '2027-01-01', editions },
  }))
  await page.goto('/')
  const cards = page.locator('.archive-card time')
  await expect(cards).toHaveText(['Dec 30', 'Dec 29'])
  await page.getByRole('link', { name: 'Archive', exact: true }).click()
  await expect(cards).toHaveText(['Dec 31', 'Dec 30', 'Dec 29'])
  await expect(page.getByText('3 editions', { exact: true })).toBeVisible()
  await page.getByRole('searchbox').fill('2026-12-28')
  await expect(cards).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(cards).toHaveText(['Dec 31', 'Dec 30', 'Dec 29'])

  await page.clock.fastForward(40_000)
  await expect(cards).toHaveText(['Dec 31', 'Dec 30'])
  await page.getByRole('link', { name: 'Daily puzzle', exact: true }).click()
  await expect(cards).toHaveText(['Dec 30'])
})
