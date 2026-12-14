/**
 * The phone stays signed in when chat alerts reject a token that is not a volunteer session.
 * An oversight sign-in must not be cleared by that rejection.
 */
import { test, expect } from '@playwright/test'

test('chat alerts reject a token that is not a volunteer session', async ({ request }) => {
  const badge = await request.get('/api/chat/push/badge', {
    headers: { Authorization: 'Bearer not-a-volunteer-session' },
  })
  expect(badge.status()).toBe(401)
  const badgeBody = await badge.json()
  expect(badgeBody.success).toBe(false)

  const native = await request.post('/api/chat/push/native', {
    headers: { Authorization: 'Bearer not-a-volunteer-session' },
    data: { expoPushToken: 'ExponentPushToken[release-check]', platform: 'ios' },
  })
  expect(native.status()).toBe(401)
  const nativeBody = await native.json()
  expect(nativeBody.success).toBe(false)
})
