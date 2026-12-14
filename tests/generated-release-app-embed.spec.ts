/**
 * Pages opened from the phone app mark the document so the website bar,
 * header, and plus button stay hidden under the app's own tab bar.
 */
import { test, expect } from '@playwright/test'

test('a phone app session hides the website bar', async ({ page, context, baseURL }) => {
  await context.addCookies([
    {
      name: 'theoshift_app',
      value: '1',
      url: baseURL || 'http://localhost:3001',
    },
  ])

  await page.goto('/auth/signin')
  await expect(page.locator('html')).toHaveClass(/theoshift-app/)
  await expect(page.locator('.theoshift-phone-nav')).toHaveCount(0)
  await expect(page.locator('.theoshift-fab')).toHaveCount(0)
})
