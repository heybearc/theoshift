import { useEffect, useState, type ComponentType } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Linking from 'expo-linking'
import { WebView } from 'react-native-webview'
import { theme } from '@/constants/theme'
import { apiRequest } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useStaffEvents } from '@/lib/staffEvents'

const Browser = WebView as unknown as ComponentType<Record<string, unknown>>

const hideSiteChrome = `
  (function () {
    document.documentElement.classList.add('theoshift-app')
    document.cookie = 'theoshift_app=1; path=/; SameSite=Lax'
  })()
  true
`

export function PickEvent() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>Choose an event</Text>
      <Text style={styles.emptyBody}>Volunteers and Positions follow the event you pick on the Events tab.</Text>
      <Pressable onPress={() => router.navigate('/')} style={styles.button}>
        <Text style={styles.buttonText}>Open Events</Text>
      </Pressable>
    </View>
  )
}

export default function StaffWebPage({ path }: { path: string }) {
  const { staffToken, apiBase } = useAuth()
  const { event } = useStaffEvents()
  const [uri, setUri] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function open() {
      setError('')
      setUri('')
      if (!staffToken) {
        if (!cancelled) setError('Sign in as oversight to open this page.')
        return
      }
      try {
        const result = await apiRequest<{ data: { code: string } }>(apiBase, '/api/auth/mobile/web-handoff', {
          method: 'POST',
          token: staffToken,
          body: { path },
        })
        if (!cancelled) {
          setUri(`${apiBase}/api/auth/mobile/web-session?code=${encodeURIComponent(result.data.code)}`)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not open that page')
      }
    }
    void open()
    return () => {
      cancelled = true
    }
  }, [apiBase, path, staffToken])

  return (
    <View style={styles.screen}>
      <View style={styles.crumb}>
        <Pressable accessibilityRole="button" onPress={() => router.navigate('/')} hitSlop={8}>
          <Text style={styles.crumbLink}>Events</Text>
        </Pressable>
        <Text style={styles.crumbSep}>/</Text>
        <Text style={styles.crumbTitle} numberOfLines={1}>
          {event?.name || 'Event'}
        </Text>
      </View>
      {!uri && !error ? <ActivityIndicator style={styles.spinner} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {uri ? (
        <Browser
          source={{ uri }}
          style={styles.web}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          originWhitelist={['https://*', 'http://*']}
          injectedJavaScript={hideSiteChrome}
          onShouldStartLoadWithRequest={(request: { url: string }) => {
            let host = ''
            let pathname = ''
            try {
              const url = new URL(request.url)
              host = url.host
              pathname = url.pathname
            } catch {
              return true
            }
            let apiHost = 'theoshift.com'
            try {
              apiHost = new URL(apiBase).host
            } catch {
              apiHost = 'theoshift.com'
            }
            const allowed = host === 'theoshift.com' || host === apiHost || host === 'localhost'
            if (!allowed) {
              void Linking.openURL(request.url)
              return false
            }
            if (pathname === '/auth/signin' || pathname === '/auth/error') {
              setError('Sign in again in the TheoShift app.')
              setUri('')
              return false
            }
            return true
          }}
          onError={() => setError('Could not load that page')}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    minHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
    backgroundColor: '#fff',
  },
  crumbLink: { color: theme.navy, fontWeight: '700', fontSize: 16 },
  crumbSep: { color: theme.muted, fontSize: 16 },
  crumbTitle: { flex: 1, color: theme.ink, fontSize: 16, fontWeight: '600' },
  web: { flex: 1 },
  spinner: { marginTop: 24 },
  error: { color: '#b91c1c', lineHeight: 22, padding: 16 },
  empty: { flex: 1, backgroundColor: theme.canvas, padding: 24, justifyContent: 'center' },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: theme.ink },
  emptyBody: { marginTop: 8, color: theme.muted, lineHeight: 22, fontSize: 16 },
  button: {
    marginTop: 20,
    backgroundColor: theme.navy,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
