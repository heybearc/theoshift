/**
 * Generated release tests for Cloudigan Mail, phone event QR, calendar-day
 * dates, and classic Positions retirement.
 */
import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './login-helper'
import { getBaseUrl, getValidEventId } from './helpers/test-config'

const BASE_URL = getBaseUrl()

function calendarDayFromApi(value: string): { year: number; month: number; day: number } {
  const key = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!key) {
    throw new Error(`Event date is not a calendar day: ${value}`)
  }
  return { year: Number(key[1]), month: Number(key[2]), day: Number(key[3]) }
}

function fullCalendarLabel(value: string): string {
  const { year, month, day } = calendarDayFromApi(value)
  const date = new Date(year, month - 1, day)
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

test.describe('Generated release — mail, QR, dates, Positions', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('admin email configuration uses Cloudigan Mail', async ({ page }) => {
    const response = await page.request.get(`${BASE_URL}/api/admin/email-config`)
    expect(response.ok()).toBeTruthy()
    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.data.provider).toBe('cloudigan-mail')
    expect(body.data.gatewayUrl).toContain('mail.cloudigan.net')
    expect(body.data.fromEmail).toBeTruthy()

    const save = await page.request.post(`${BASE_URL}/api/admin/email-config`, {
      data: { smtpServer: 'smtp.example.com' },
    })
    expect(save.status()).toBe(400)
    const saveBody = await save.json()
    expect(saveBody.success).toBe(false)
    expect(String(saveBody.error)).toMatch(/Cloudigan Mail/i)

    await page.goto(`${BASE_URL}/admin/email-config`)
    await expect(page.getByText(/TheoShift sends mail through Cloudigan Mail/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('heading', { name: /Cloudigan Mail/i })).toBeVisible()
    await expect(page.getByText(/Gmail app passwords are no longer used/i)).toBeVisible()
    await expect(page.locator('input[type="password"]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Send Test Email/i })).toBeVisible()
  })

  test('email help describes Cloudigan Mail', async ({ page }) => {
    await page.goto(`${BASE_URL}/help/email-config`)
    await expect(
      page.getByText(/TheoShift sends invitations, sign-in links, and assignment notices through Cloudigan Mail/i)
    ).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Gmail app passwords are not used/i)).toBeVisible()
  })

  test('classic Positions address opens the day board', async ({ page }) => {
    const eventId = await getValidEventId(page)
    await page.goto(`${BASE_URL}/events/${eventId}/positions`)
    await page.waitForURL(new RegExp(`/events/${eventId}/positions-next`))
    await expect(page.getByText(/Stations by day/i).first()).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('link', { name: /Use classic layout/i })).toHaveCount(0)
  })

  test('event page shows the stored calendar day', async ({ page }) => {
    const eventId = await getValidEventId(page)
    const response = await page.request.get(`${BASE_URL}/api/events/${eventId}`)
    expect(response.ok()).toBeTruthy()
    const body = await response.json()
    const event = body?.data?.event || body?.event || body?.data || body
    expect(event?.startDate).toBeTruthy()

    await page.goto(`${BASE_URL}/events/${eventId}`)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByText('Start Date')).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(fullCalendarLabel(String(event.startDate))).first()).toBeVisible()
  })

  test('phone app can open and close the event QR sheet', async ({ page }) => {
    const eventId = await getValidEventId(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.context().addCookies([
      { name: 'theoshift_app', value: '1', url: BASE_URL },
      { name: 'theoshift_app_menu', value: '1', url: BASE_URL },
    ])
    await page.goto(`${BASE_URL}/events/${eventId}`)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.locator('html')).toHaveClass(/theoshift-app-menu/)

    await page.evaluate(() => {
      const button = document.querySelector('[data-app-action="qr"]') as HTMLButtonElement | null
      button?.click()
    })

    const sheet = page.locator('.theoshift-qr-sheet')
    await expect(sheet).toBeVisible({ timeout: 10000 })
    await expect(sheet.getByRole('heading', { name: /Event QR Code/i })).toBeVisible()
    await expect(page.locator('#event-qr-code')).toBeVisible()

    await sheet.getByRole('button', { name: '×' }).click()
    await expect(sheet).toHaveCount(0)
    await expect(page).toHaveURL(new RegExp(`/events/${eventId}`))
    await expect(page.locator('body')).toBeVisible()
  })
})
