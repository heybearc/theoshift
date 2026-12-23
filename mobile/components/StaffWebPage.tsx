import { useEffect, useRef, useState, type ComponentType } from 'react'
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Linking from 'expo-linking'
import { WebView } from 'react-native-webview'
import { theme } from '@/constants/theme'
import { apiRequest } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useStaffEvents } from '@/lib/staffEvents'

const Browser = WebView as unknown as ComponentType<Record<string, unknown>>

const hideSiteChrome = `
  (function () {
    document.documentElement.classList.add('theoshift-app', 'theoshift-app-menu')
    document.cookie = 'theoshift_app=1; path=/; SameSite=Lax'
    document.cookie = 'theoshift_app_menu=1; path=/; SameSite=Lax'
  })()
  true
`

type MenuItem = { id: string; label: string; href?: string; action?: string }

type EventMenu = {
  current?: string
  items: MenuItem[]
  actions: MenuItem[]
}

function fallbackMenu(path: string): EventMenu {
  const id = path.match(/^\/events\/([^/]+)/)?.[1]
  if (!id) return { items: [], actions: [] }
  return {
    current: path.includes('/volunteers') ? 'volunteers' : path.includes('/positions') ? 'positions' : 'overview',
    items: [
      { id: 'overview', label: 'Overview', href: `/events/${id}` },
      { id: 'volunteers', label: 'Volunteers', href: `/events/${id}/volunteers` },
      { id: 'positions', label: 'Positions', href: `/events/${id}/positions-next` },
      { id: 'documents', label: 'Documents', href: `/events/${id}/documents` },
      { id: 'chat', label: 'Chat', href: `/events/${id}/chat` },
    ],
    actions: [
      { id: 'settings', label: 'Settings', href: `/events/${id}/edit` },
      { id: 'qr', label: 'Event QR code', action: 'qr' },
    ],
  }
}

export function PickEvent() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>Choose an event</Text>
      <Text style={styles.emptyBody}>Open an event from the list. Overview, Positions, Volunteers, and the other sections belong to that event.</Text>
      <Pressable onPress={() => router.navigate('/')} style={styles.button}>
        <Text style={styles.buttonText}>Open Events</Text>
      </Pressable>
    </View>
  )
}

export default function StaffWebPage({ path }: { path: string }) {
  const { staffToken, apiBase } = useAuth()
  const { event } = useStaffEvents()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const tablet = width >= 768
  const webRef = useRef<{ injectJavaScript: (script: string) => void } | null>(null)
  const [uri, setUri] = useState('')
  const [error, setError] = useState('')
  const [menu, setMenu] = useState<EventMenu | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const shown = menu && menu.items.length > 0 ? menu : fallbackMenu(path)
  const sidebar = tablet && shown.items.length > 0
  const sectionTabs = shown.items.filter((item) => item.id === 'overview' || item.id === 'positions' || item.id === 'volunteers')

  useEffect(() => {
    setMenu(null)
    setMenuOpen(tablet)
  }, [path, tablet])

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

  function run(script: string) {
    webRef.current?.injectJavaScript(`${script}; true;`)
  }

  function choose(item: MenuItem) {
    if (!sidebar) setMenuOpen(false)
    if (item.href) {
      run(`window.location.assign(${JSON.stringify(item.href)})`)
      return
    }
    if (item.action === 'qr') {
      run(`(function(){
        var btn=document.querySelector('[data-app-action="qr"]');
        var chrome=document.querySelector('.theoshift-event-chrome');
        if(btn)btn.click();
        setTimeout(function(){
          var sheet=document.querySelector('.theoshift-qr-sheet');
          if(!sheet||!chrome||!chrome.contains(sheet))return;
          var host=document.getElementById('theoshift-phone-qr');
          if(host)host.remove();
          host=document.createElement('div');
          host.id='theoshift-phone-qr';
          host.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(107,114,128,.75);display:flex;align-items:center;justify-content:center;padding:16px;';
          var copy=sheet.cloneNode(true);
          copy.style.position='relative';
          copy.style.zIndex='1';
          copy.style.maxHeight='90vh';
          copy.style.overflow='auto';
          host.appendChild(copy);
          document.body.appendChild(host);
          host.addEventListener('click',function(event){
            var button=event.target.closest?event.target.closest('button'):null;
            var label=button?String(button.textContent||'').trim():'';
            if(!copy.contains(event.target)||/close|×/i.test(label)){host.remove();return;}
            if(button){
              Array.prototype.forEach.call(sheet.querySelectorAll('button'),function(original){
                if(String(original.textContent||'').trim()===label)original.click();
              });
            }
          });
        },400);
      })()`)
      return
    }
    if (item.action === 'view-as') {
      run(`(function(){
        var select=document.getElementById('theoshift-view-as-select');
        if(select){select.scrollIntoView({behavior:'smooth',block:'center'});select.focus();}
      })()`)
      return
    }
    if (item.action === 'delete') {
      run(`(function(){
        var btn=document.querySelector('[data-app-action="delete"]');
        if(btn)btn.click();
      })()`)
    }
  }

  const menuBody = (
      <ScrollView style={styles.menuScroll} contentContainerStyle={styles.menuContent}>
        <Text style={styles.menuHeading}>This event</Text>
        {shown.items.map((item) => {
          const active = item.id === shown.current
          return (
            <Pressable key={item.id} onPress={() => choose(item)} style={[styles.menuRow, active && styles.menuRowOn]}>
              <Text style={[styles.menuLabel, active && styles.menuLabelOn]}>{item.label}</Text>
            </Pressable>
          )
        })}
        {shown.actions.length > 0 ? <Text style={styles.menuHeading}>Tools</Text> : null}
        {shown.actions.map((item) => (
          <Pressable key={item.id} onPress={() => choose(item)} style={styles.menuRow}>
            <Text style={styles.menuLabel}>{item.label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => router.navigate('/more')} style={styles.menuRow}>
          <Text style={styles.menuLabel}>Help</Text>
        </Pressable>
      </ScrollView>
  )

  return (
    <View style={styles.screen}>
      <View style={[styles.crumb, { paddingTop: insets.top }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))}
          hitSlop={8}
          style={styles.backButton}
        >
          <Text style={styles.crumbLink}>Events</Text>
        </Pressable>
        <Text style={styles.crumbTitle} numberOfLines={1}>
          {event?.name || 'Event'}
        </Text>
        {tablet ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Event menu"
            onPress={() => setMenuOpen((open) => !open)}
            style={styles.menuButton}
          >
            <Text style={styles.menuIcon}>{menuOpen ? '✕' : '☰'}</Text>
          </Pressable>
        ) : (
          <View style={styles.menuButton} />
        )}
      </View>
      <View style={styles.body}>
        {sidebar && menuOpen ? <View style={styles.sidebar}>{menuBody}</View> : null}
        <View style={styles.webWrap}>
          {!uri && !error ? <ActivityIndicator style={styles.spinner} /> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {uri ? (
            <Browser
              ref={webRef}
              source={{ uri }}
              style={styles.web}
              sharedCookiesEnabled
              thirdPartyCookiesEnabled
              domStorageEnabled
              setSupportMultipleWindows={false}
              originWhitelist={['https://*', 'http://*']}
              injectedJavaScriptBeforeContentLoaded={hideSiteChrome}
              injectedJavaScript={hideSiteChrome}
              onLoadEnd={() => webRef.current?.injectJavaScript(hideSiteChrome)}
              onMessage={(event: { nativeEvent: { data: string } }) => {
                try {
                  const data = JSON.parse(event.nativeEvent.data) as EventMenu & { type?: string }
                  if (data.type === 'event-deleted') {
                    router.navigate('/')
                    return
                  }
                  if (data.type === 'event-menu' && Array.isArray(data.items)) {
                    setMenu({ current: data.current, items: data.items, actions: data.actions || [] })
                  }
                } catch {
                  return
                }
              }}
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
      </View>
      {!sidebar && sectionTabs.length > 0 ? (
        <View style={[styles.eventTabs, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          {sectionTabs.map((item) => {
            const active = item.id === shown.current
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => choose(item)}
                style={styles.eventTab}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={[styles.eventTabLabel, active && styles.eventTabLabelOn]}
                >
                  {item.label}
                </Text>
              </Pressable>
            )
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More event sections"
            onPress={() => setMenuOpen(true)}
            style={styles.eventTab}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={[styles.eventTabLabel, menuOpen && styles.eventTabLabelOn]}
            >
              More
            </Text>
          </Pressable>
        </View>
      ) : null}
      <Modal visible={!sidebar && menuOpen} animationType="fade" transparent onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.modal}>
          <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} />
          <View style={[styles.sheet, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>{menuBody}</View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
    backgroundColor: '#fff',
  },
  backButton: { minHeight: 44, justifyContent: 'center' },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: { fontSize: 22, color: theme.navy, fontWeight: '700' },
  crumbLink: { color: theme.navy, fontWeight: '700', fontSize: 16, paddingHorizontal: 8 },
  crumbTitle: { flex: 1, color: theme.ink, fontSize: 17, fontWeight: '700' },
  eventTabs: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.line,
    backgroundColor: '#fff',
    paddingTop: 6,
  },
  eventTab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  eventTabLabel: { color: '#64748b', fontWeight: '600', fontSize: 12 },
  eventTabLabelOn: { color: theme.navy, fontWeight: '700' },
  body: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 280, borderRightWidth: 1, borderRightColor: theme.line, backgroundColor: '#f8fafc' },
  webWrap: { flex: 1 },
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
  modal: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.35)' },
  sheet: { width: 300, maxWidth: '86%', backgroundColor: '#fff' },
  menuScroll: { flex: 1 },
  menuContent: { padding: 12, paddingBottom: 24 },
  menuHeading: {
    marginTop: 8,
    marginBottom: 4,
    color: theme.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  menuRow: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  menuRowOn: { backgroundColor: '#eff6ff' },
  menuLabel: { fontSize: 17, color: theme.ink },
  menuLabelOn: { color: theme.navy, fontWeight: '700' },
})
