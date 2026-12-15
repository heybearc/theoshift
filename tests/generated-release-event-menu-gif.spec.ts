/**
 * The phone app keeps event tools behind one Menu control, and GIF search
 * stays behind a signed-in session.
 */
import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './login-helper'

test('the phone app menu cookie is on the document before the page paints', async ({ page, context, request, baseURL }) => {
  const origin = baseURL || 'http://localhost:3001'
  await context.addCookies([
    { name: 'theoshift_app', value: '1', url: origin },
    { name: 'theoshift_app_menu', value: '1', url: origin },
  ])

  await page.goto('/auth/signin')
  await expect(page.locator('html')).toHaveClass(/theoshift-app/)
  await expect(page.locator('html')).toHaveClass(/theoshift-app-menu/)

  const search = await request.get('/api/chat/gifs?q=thanks')
  expect(search.status()).toBe(401)
  const searchBody = await search.json()
  expect(searchBody.success).toBe(false)
  expect(searchBody.error).toBe('Sign in to search GIFs')

  const file = await request.get(`/api/chat/gifs/file?url=${encodeURIComponent('https://gifjif.com/media/thanks.gif')}`)
  expect(file.status()).toBe(401)
  const fileBody = await file.json()
  expect(fileBody.success).toBe(false)
})

test('the installed phone app opens event tools from Menu', async ({ page, context, baseURL }) => {
  const origin = baseURL || 'http://localhost:3001'
  await context.addCookies([{ name: 'theoshift_app', value: '1', url: origin }])
  await loginAsAdmin(page)

  await page.goto('/events')
  const eventHref = await page.locator('a[href^="/events/"]').evaluateAll((links) => {
    const href = links
      .map((link) => link.getAttribute('href') || '')
      .find((href) => /^\/events\/[^/]+$/.test(href))
    return href || ''
  })
  expect(eventHref).toMatch(/^\/events\/[^/]+$/)
  await page.goto(eventHref)

  const menu = page.getByRole('button', { name: 'Event menu' })
  await expect(menu).toBeVisible()
  await expect(page.locator('.theoshift-event-chrome')).toBeHidden()
  await menu.click()
  await expect(page.locator('.theoshift-event-chrome')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Event QR Code' })).toBeVisible()
})
