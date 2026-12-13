/**
 * The phone sign-in uses the same roles and actions as the website.
 * Phone notification registration stays behind a signed-in session.
 */
import { test, expect } from '@playwright/test'

test('website sign-in offers oversight and volunteer the same way the phone does', async ({ page }) => {
  await page.goto('/auth/signin')
  await expect(page.getByRole('heading', { name: 'TheoShift' })).toBeVisible()
  await expect(page.getByText('Event Coordination Platform')).toBeVisible()
  await expect(page.getByRole('button', { name: /Oversight/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Volunteer/ })).toBeVisible()
  await expect(page.getByText('Signing in as Oversight or Support')).toBeVisible()
  await expect(page.locator('#oversight-email')).toBeVisible()
  await expect(page.locator('#oversight-password')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible()

  await page.getByRole('button', { name: /Volunteer/ }).click()
  await expect(page.getByText('Signing in as Volunteer')).toBeVisible()
  await expect(page.locator('#volunteer-email')).toBeVisible()
  await expect(page.locator('#volunteer-code')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign in with code' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send Sign-In Link' })).toBeVisible()
})

test('registering a phone for message alerts requires a sign-in', async ({ request }) => {
  const response = await request.post('/api/chat/push/native', {
    data: { expoPushToken: 'ExponentPushToken[release-check]', platform: 'ios' },
  })
  expect(response.status()).toBe(401)
  const body = await response.json()
  expect(body.success).toBe(false)
})
