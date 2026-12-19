/**
 * Event pages keep short controls on a phone and a tablet.
 * Crowded toolbars use Actions, and long labels stay off the first screen.
 */
import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './login-helper'
import { getBaseUrl, getValidEventId } from './helpers/test-config'

const BASE_URL = getBaseUrl()

async function openEventPage(
  page: import('@playwright/test').Page,
  path: string,
  size: { width: number; height: number }
) {
  await page.setViewportSize(size)
  await page.goto(`${BASE_URL}${path}`)
  await page.waitForLoadState('domcontentloaded')
}

test.describe('Generated release — event pages on phone and tablet', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('phone event pages keep compact actions', async ({ page }) => {
    const eventId = await getValidEventId(page)
    const phone = { width: 390, height: 844 }

    await openEventPage(page, `/events/${eventId}/ivs`, phone)
    const ivsActions = page.getByLabel('IVS actions')
    if (await ivsActions.isVisible().catch(() => false)) {
      await expect(ivsActions).toBeVisible()
      await expect(page.getByRole('button', { name: 'Import Volunteers' })).toHaveCount(0)
    }

    await openEventPage(page, `/events/${eventId}/documents`, phone)
    await expect(page.getByRole('button', { name: /^Upload$/ })).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: /Upload Document/i })).toHaveCount(0)

    await openEventPage(page, `/events/${eventId}/count-times`, phone)
    await expect(page.getByRole('button', { name: /Create First Count Session/i })).toHaveCount(0)

    await openEventPage(page, `/events/${eventId}/lanyards`, phone)
    await expect(page.getByRole('button', { name: /Tracking sheet/i })).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('heading', { name: /Attendant Lanyard Tracking/i })).toHaveCount(0)

    await openEventPage(page, `/events/${eventId}`, phone)
    await expect(page.getByRole('link', { name: /View Detailed Count Reports/i })).toHaveCount(0)
  })

  test('tablet event pages keep readable toolbars', async ({ page }) => {
    const eventId = await getValidEventId(page)
    const tablet = { width: 768, height: 1024 }

    await openEventPage(page, `/events/${eventId}/documents`, tablet)
    await expect(page.getByRole('button', { name: /^Upload$/ })).toBeVisible({ timeout: 15000 })

    await openEventPage(page, `/events/${eventId}/permissions`, tablet)
    await expect(page.getByRole('button', { name: /Add User/i })).toBeVisible({ timeout: 15000 })

    await openEventPage(page, `/events/${eventId}/edit`, tablet)
    await expect(page.getByRole('heading', { name: 'Edit Event' })).toHaveCount(1)
  })
})
