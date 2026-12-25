/**
 * Phone layout keeps padding, view-as opens a volunteer dashboard,
 * delete removes a throwaway event, and release notes stay readable in the app.
 */
import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './login-helper'
import { getBaseUrl, getValidEventId } from './helpers/test-config'

const BASE_URL = getBaseUrl()

test.describe('Generated release — phone layout, view-as, delete, release notes', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('event page keeps padded controls, view-as, and a full-size delete button', async ({ page }) => {
    const eventId = await getValidEventId(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${BASE_URL}/events/${eventId}`)
    await page.waitForLoadState('domcontentloaded')

    const viewAs = page.locator('#theoshift-view-as-select')
    await expect(viewAs).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: /Start View-As/i })).toBeVisible()

    const deleteButton = page.getByRole('button', { name: /^Delete event$/i })
    await expect(deleteButton).toBeVisible()
    const deleteBox = await deleteButton.boundingBox()
    expect(deleteBox?.height || 0).toBeGreaterThanOrEqual(44)

    const startButton = page.getByRole('button', { name: /Start View-As/i })
    const pad = await startButton.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        top: parseFloat(style.paddingTop),
        left: parseFloat(style.paddingLeft),
      }
    })
    expect(pad.top).toBeGreaterThan(0)
    expect(pad.left).toBeGreaterThan(0)
  })

  test('view-as opens the selected volunteer dashboard', async ({ page }) => {
    const eventId = await getValidEventId(page)
    await page.goto(`${BASE_URL}/events/${eventId}`)
    const viewAs = page.locator('#theoshift-view-as-select')
    await expect(viewAs).toBeVisible({ timeout: 15000 })
    await expect.poll(async () => viewAs.locator('option').count(), { timeout: 15000 }).toBeGreaterThan(1)

    const optionCount = await viewAs.locator('option').count()
    expect(optionCount).toBeGreaterThan(1)
    const volunteerName = (await viewAs.locator('option').nth(1).textContent())?.trim() || ''
    const volunteerId = await viewAs.locator('option').nth(1).getAttribute('value')
    expect(volunteerId).toBeTruthy()

    await viewAs.selectOption(volunteerId!)
    await page.getByRole('button', { name: /Start View-As/i }).click()
    await page.waitForURL(new RegExp(`/volunteer/dashboard\\?.*viewAsVolunteerId=${volunteerId}`), {
      timeout: 20000,
    })
    await expect(page.getByText(/View-as volunteer simulation is active/i)).toBeVisible({ timeout: 15000 })
    if (volunteerName) {
      const firstName = volunteerName.split(' ')[0]
      await expect(page.getByRole('heading', { name: new RegExp(`Welcome, ${firstName}`, 'i') })).toBeVisible({
        timeout: 15000,
      })
    }
  })

  test('admin can delete a throwaway event', async ({ page }) => {
    const stamp = Date.now()
    const create = await page.request.post(`${BASE_URL}/api/events`, {
      data: {
        name: `Release delete ${stamp}`,
        eventType: 'CIRCUIT_ASSEMBLY',
        startDate: '2027-06-01',
        endDate: '2027-06-01',
        startTime: '09:00',
        endTime: '16:00',
        location: 'Willoughby Assembly Hall',
      },
    })
    const createBody = await create.text()
    expect(create.ok(), createBody).toBeTruthy()
    const created = JSON.parse(createBody)
    const eventId = created?.data?.id
    expect(eventId).toBeTruthy()

    const del = await page.request.delete(`${BASE_URL}/api/events/${eventId}`)
    expect(del.ok()).toBeTruthy()
    const body = await del.json()
    expect(body.success).toBeTruthy()

    const gone = await page.request.get(`${BASE_URL}/api/events/${eventId}`)
    expect(gone.status()).toBeGreaterThanOrEqual(400)
  })

  test('release notes stay readable when the page is opened from the app', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${BASE_URL}/release-notes`)
    await page.evaluate(() => {
      document.documentElement.classList.add('theoshift-app')
    })
    await expect(page.getByRole('heading', { name: /^Release Notes$/i })).toBeVisible({ timeout: 15000 })
    const headerHidden = await page.locator('.theoshift-site-header').evaluate((el) => {
      return getComputedStyle(el).display === 'none'
    })
    expect(headerHidden).toBeTruthy()
    const logo = page.locator('img[alt="TheoShift Logo"]')
    if (await logo.count()) {
      const box = await logo.boundingBox()
      expect((box?.height || 0) === 0 || (box?.height || 0) <= 48).toBeTruthy()
    }
  })

  test('edit page exposes Clone Event', async ({ page }) => {
    const eventId = await getValidEventId(page)
    await page.goto(`${BASE_URL}/events/${eventId}/edit`)
    await expect(page.getByRole('button', { name: /Clone Event/i })).toBeVisible({ timeout: 15000 })
  })
})
