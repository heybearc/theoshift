import { useLayoutEffect } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, useNavigation } from 'expo-router'
import DeviceAccessRows from '@/components/DeviceAccessRows'
import MenuRow from '@/components/MenuRow'
import { theme } from '@/constants/theme'
import { profileNeedsAttention, useDashboard } from '@/lib/dashboard'
import { useAuth } from '@/lib/auth'
import { isOversightRole } from '@/lib/roles'
import { useStaffEvents } from '@/lib/staffEvents'

export default function MoreScreen() {
  const { token, staffToken, staff, apiBase, signOut } = useAuth()
  const oversight = Boolean(staff && isOversightRole(staff.role))
  const navigation = useNavigation()
  const sessionToken = token || staffToken

  useLayoutEffect(() => {
    navigation.setOptions({ title: oversight ? 'Help' : 'More' })
  }, [navigation, oversight])

  if (oversight) return <OversightHelp apiBase={apiBase} onSignOut={() => void signOut()} />
  const { data, loading, error, reload } = useDashboard()
  const needsProfile = profileNeedsAttention(data?.volunteer)
  const pendingAnnouncements = data?.announcements?.length || 0

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {loading ? <ActivityIndicator style={styles.spinner} /> : null}
      {error ? (
        <View>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={() => void reload()}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {needsProfile ? (
        <Pressable style={styles.banner} onPress={() => router.push('/more/profile')}>
          <Text style={styles.bannerTitle}>Confirm your contact info</Text>
          <Text style={styles.bannerBody}>Your email and phone need a quick check before the event.</Text>
        </Pressable>
      ) : null}

      {data?.announcements?.map((item) => (
        <View key={item.id} style={[styles.card, item.type === 'URGENT' && styles.urgent]}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.meta}>{item.message}</Text>
        </View>
      ))}

      <MenuRow
        title="Website tools"
        detail="IVS requests, event management, admin, help, and feedback"
        onPress={() => router.push('/tools')}
      />
      {token ? (
        <>
      {(data?.oversightContacts?.length || 0) > 0 ? (
        <MenuRow
          title="Contacts"
          detail="Your overseer and keyman"
          onPress={() => router.push('/more/contacts')}
        />
      ) : null}
      {data?.canViewArrivals ? (
        <MenuRow
          title="My volunteers"
          detail="Your positions, assignments, counts, check-in, and lanyards"
          onPress={() => router.push('/more/arrivals')}
        />
      ) : null}
      <MenuRow
        title="Availability"
        detail="Tell your overseer which days you can serve"
        onPress={() => router.push('/more/availability')}
      />
      <MenuRow
        title="Documents"
        detail={data ? `${data.documents.length} published` : 'Event files shared with you'}
        onPress={() => router.push('/more/documents')}
      />
      <MenuRow
        title="Profile"
        detail={needsProfile ? 'Needs confirmation' : 'Email and phone'}
        onPress={() => router.push('/more/profile')}
      />
      <MenuRow
        title="Phones signed in"
        detail="Sign out a lost phone"
        onPress={() => router.push('/more/phones')}
      />
        </>
      ) : null}
      {token && data?.isIVSTeamMember ? (
        <MenuRow
          title="Early check-in"
          detail="Check in volunteers arriving early"
          onPress={() => router.push('/more/checkin')}
        />
      ) : null}

      {pendingAnnouncements === 0 && !loading && data ? (
        <Text style={styles.empty}>No announcements for this event.</Text>
      ) : null}

      {sessionToken ? <DeviceAccessRows apiBase={apiBase} token={token} /> : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => void signOut()}
        style={({ pressed }) => [styles.signOutButton, pressed && styles.signOutPressed]}
      >
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  )
}

function OversightHelp({ apiBase, onSignOut }: { apiBase: string; onSignOut: () => void }) {
  const { staff, token } = useAuth()
  const { event } = useStaffEvents()
  const admin = staff?.role === 'ADMIN'

  function open(path: string, title: string) {
    router.push({ pathname: '/site', params: { path, title, kind: 'staff' } })
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {event ? <Text style={styles.eventName}>{event.name}</Text> : null}
      <MenuRow title="Help" detail="Guides for every part of TheoShift" onPress={() => open('/help', 'Help')} />
      <MenuRow title="Send feedback" detail="Tell us what to fix or add" onPress={() => open('/help/feedback', 'Send feedback')} />
      <MenuRow title="My feedback" detail="Replies to feedback you sent" onPress={() => open('/help/my-feedback', 'My feedback')} />
      <MenuRow title="Release notes" detail="What changed" onPress={() => open('/release-notes', 'Release notes')} />
      {admin ? (
        <>
          <Text style={styles.section}>System</Text>
          <MenuRow title="Admin home" detail="System dashboard" onPress={() => open('/admin', 'Admin')} />
          <MenuRow title="Users" detail="Accounts and invitations" onPress={() => open('/admin/users', 'Users')} />
          <MenuRow title="Feedback inbox" detail="Feedback from the field" onPress={() => open('/admin/feedback', 'Feedback')} />
        </>
      ) : null}
      <DeviceAccessRows apiBase={apiBase} token={token} />
      <Pressable
        accessibilityRole="button"
        onPress={onSignOut}
        style={({ pressed }) => [styles.signOutButton, pressed && styles.signOutPressed]}
      >
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32 },
  card: { marginTop: 12, backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  urgent: { borderColor: '#f59e0b', backgroundColor: '#fffbeb' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  meta: { marginTop: 4, color: '#475569', lineHeight: 20 },
  banner: { marginTop: 4, backgroundColor: '#eff6ff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#bfdbfe' },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: '#1e3a8a' },
  bannerBody: { marginTop: 4, color: '#1e40af', lineHeight: 20 },
  empty: { marginTop: 20, color: '#475569' },
  eventName: { color: theme.ink, fontSize: 20, fontWeight: '700' },
  section: { marginTop: 22, color: theme.navy, fontWeight: '700', fontSize: 13, letterSpacing: 0.4 },
  error: { marginTop: 16, color: '#b91c1c' },
  link: { color: theme.navy, fontWeight: '600', marginTop: 8, minHeight: 44 },
  signOutButton: {
    marginTop: 28,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutPressed: { backgroundColor: '#fef2f2' },
  signOutText: { color: '#b91c1c', fontWeight: '700', fontSize: 16 },
  spinner: { marginTop: 12 },
})
