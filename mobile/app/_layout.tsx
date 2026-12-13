import { useFonts } from 'expo-font'
import { Stack, useRouter, useSegments } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useRef, useState } from 'react'
import 'react-native-reanimated'

import BiometricLock from '@/components/BiometricLock'
import { theme } from '@/constants/theme'
import { AuthProvider, useAuth } from '@/lib/auth'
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
  const alertToken = token || staffToken
  const [locked, setLocked] = useState(false)
  const [lockReady, setLockReady] = useState(false)
  const [accessReady, setAccessReady] = useState(false)
  const decided = useRef(false)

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
    if (!signedIn) {
      setAccessReady(true)
      return
    }
    setAccessReady(false)
    void maybeOfferBiometric().finally(() => {
      if (!cancelled) setAccessReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [ready, lockReady, locked, signedIn])

  useEffect(() => {
    if (!ready || !lockReady || locked || !accessReady) return
    if (!alertToken) {
      void clearAppBadge().catch(() => undefined)
      return
    }
    return startPhoneAlerts(apiBase, alertToken, ({ channelId, eventId }) => {
      router.push({
        pathname: '/chat/[channelId]',
        params: eventId ? { channelId, eventId } : { channelId },
      })
    })
  }, [ready, lockReady, locked, accessReady, alertToken, apiBase, router])

  useEffect(() => {
    if (!ready) return
    const onLogin = segments[0] === 'login'
    if (!signedIn && !onLogin) router.replace('/login')
    if (signedIn && onLogin) router.replace('/')
  }, [ready, signedIn, segments, router])

  if (!lockReady) return null
  if (locked) return <BiometricLock onUnlock={() => setLocked(false)} onSignOut={() => void signOut()} />

  return (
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
    </Stack>
  )
}
