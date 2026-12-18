import { useFonts } from 'expo-font'
import { Stack, useRouter, useSegments } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useRef, useState } from 'react'
import 'react-native-reanimated'

import BiometricLock from '@/components/BiometricLock'
import { theme } from '@/constants/theme'
import { AuthProvider, useAuth } from '@/lib/auth'
import { EventProvider } from '@/lib/events'
import { StaffEventsProvider } from '@/lib/staffEvents'
import { biometricPreference, canUseBiometrics, maybeOfferBiometric } from '@/lib/biometrics'
import { clearAppBadge, startPhoneAlerts } from '@/lib/push'

export { ErrorBoundary } from 'expo-router'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  })

  useEffect(() => {
    if (error) throw error
  }, [error])

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync()
  }, [loaded])

  if (!loaded) return null

  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  )
}

function RootNavigator() {
  const { ready, token, staffToken, apiBase, signOut } = useAuth()
  const segments = useSegments()
  const router = useRouter()
  const signedIn = Boolean(token || staffToken)
  const onLogin = segments[0] === 'login' || segments[0] === 'staff-sign-in'
  const [locked, setLocked] = useState(false)
  const [lockReady, setLockReady] = useState(false)
  const [accessReady, setAccessReady] = useState(false)
  const decided = useRef(false)
  const offeringBiometric = useRef(false)

  useEffect(() => {
    if (!ready || decided.current) return
    decided.current = true
    const signedInNow = Boolean(token || staffToken)
    void (async () => {
      const pref = signedInNow ? await biometricPreference() : null
      const shouldLock = pref === 'on' && (await canUseBiometrics())
      setLocked(shouldLock)
      setLockReady(true)
    })()
  }, [ready, token, staffToken])

  useEffect(() => {
    if (ready && lockReady && !signedIn && locked) setLocked(false)
  }, [ready, lockReady, signedIn, locked])

  useEffect(() => {
    if (!ready || !lockReady || locked) return
    let cancelled = false
    // Face ID permission is a system dialog. Ask only after sign-in has left this screen,
    // or the dialog cancels the route change and the next Sign In stays on this page.
    if (!signedIn || onLogin) {
      offeringBiometric.current = false
      if (!signedIn) setAccessReady(true)
      return
    }
    offeringBiometric.current = true
    setAccessReady(false)
    void maybeOfferBiometric().finally(() => {
      if (cancelled) return
      offeringBiometric.current = false
      setAccessReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [ready, lockReady, locked, signedIn, onLogin])

  useEffect(() => {
    if (!ready || !lockReady || locked || !accessReady || offeringBiometric.current || onLogin) return
    // Chat alerts accept a volunteer session. A staff token gets 401 and used to sign the phone out.
    if (!token) {
      void clearAppBadge().catch(() => undefined)
      return
    }
    return startPhoneAlerts(apiBase, token, ({ channelId, eventId }) => {
      router.push({
        pathname: '/chat/[channelId]',
        params: eventId ? { channelId, eventId } : { channelId },
      })
    })
  }, [ready, lockReady, locked, accessReady, onLogin, token, apiBase, router])

  useEffect(() => {
    if (!ready) return
    if (!signedIn && segments[0] !== 'login') router.replace('/login')
    if (signedIn && segments[0] === 'login') router.replace('/')
  }, [ready, signedIn, segments, router])

  if (!lockReady) return null
  if (locked) return <BiometricLock onUnlock={() => setLocked(false)} onSignOut={() => void signOut()} />

  return (
    <EventProvider>
    <StaffEventsProvider>
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: theme.navy,
        headerTitleStyle: { fontWeight: '700', color: theme.ink },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.canvas },
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="count" options={{ title: 'Attendance count', headerBackTitle: 'Back' }} />
      <Stack.Screen name="staff-sign-in" options={{ title: 'Oversight sign-in', headerBackTitle: 'Back' }} />
      <Stack.Screen name="site" options={{ title: 'TheoShift', headerBackTitle: 'Back' }} />
      <Stack.Screen name="event" options={{ headerShown: false }} />
    </Stack>
    </StaffEventsProvider>
    </EventProvider>
  )
}
