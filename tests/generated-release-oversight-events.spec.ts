/**
 * Oversight on the phone loads its event list from the staff events API.
 * A missing or non-staff token must be rejected, and the list is read-only.
 */
import { test, expect } from '@playwright/test'

test('oversight events reject a token that is not a staff session', async ({ request }) => {
  const missing = await request.get('/api/auth/mobile/events')
  expect(missing.status()).toBe(401)
  const missingBody = await missing.json()
  expect(missingBody.success).toBe(false)
  expect(missingBody.error).toBe('Sign in as oversight')

  const bad = await request.get('/api/auth/mobile/events', {
    headers: { Authorization: 'Bearer not-a-staff-session' },
  })
  expect(bad.status()).toBe(401)
  const badBody = await bad.json()
  expect(badBody.success).toBe(false)
  expect(badBody.error).toBe('Sign in as oversight')

  const post = await request.post('/api/auth/mobile/events', {
    headers: { Authorization: 'Bearer not-a-staff-session' },
  })
  expect(post.status()).toBe(405)
  const postBody = await post.json()
  expect(postBody.success).toBe(false)
})
