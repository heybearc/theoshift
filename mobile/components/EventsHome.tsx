import { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import { theme } from '@/constants/theme'
import { useStaffEvents, type StaffEvent } from '@/lib/staffEvents'

const GROUPS = [
  { status: 'CURRENT', title: 'Current' },
  { status: 'UPCOMING', title: 'Upcoming' },
  { status: 'COMPLETED', title: 'Completed' },
] as const

function calendarLabel(value: string) {
  const key = value.match(/^(\d{4}-\d{2}-\d{2})/)?.[1]
  if (!key) return ''
  return new Date(`${key}T12:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function formatRange(event: StaffEvent) {
  const start = event.startDate ? new Date(event.startDate) : null
  if (!start || Number.isNaN(start.getTime()) || !event.startDate) return ''
  const startLabel = calendarLabel(event.startDate)
  if (!startLabel) return ''
  const endLabel = event.endDate ? calendarLabel(event.endDate) : ''
  return !endLabel || startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`
}

export default function EventsHome() {
  const { events, eventId, setEventId, loading, error, reload } = useStaffEvents()
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return events
    return events.filter((event) => `${event.name} ${event.location}`.toLowerCase().includes(needle))
  }, [events, query])

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.lead}>Tap an event to open it. Overview, Positions, Volunteers, and the rest of that event come next.</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search events"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.search}
      />
      {loading ? <ActivityIndicator style={styles.spinner} /> : null}
      {error ? (
        <Pressable onPress={reload}>
          <Text style={styles.error}>{error}. Tap to try again.</Text>
        </Pressable>
      ) : null}
      {!loading && visible.length === 0 ? <Text style={styles.empty}>No events match.</Text> : null}
      {[...GROUPS, { status: 'OTHER', title: 'Other' }].map((group) => {
        const rows =
          group.status === 'OTHER'
            ? visible.filter((event) => !GROUPS.some((known) => known.status === event.status))
            : visible.filter((event) => event.status === group.status)
        if (rows.length === 0) return null
        return (
          <View key={group.status}>
            <Text style={styles.section}>{group.title}</Text>
            {rows.map((event) => {
              const selected = event.id === eventId
              return (
                <Pressable
                  key={event.id}
                  onPress={() => {
                    setEventId(event.id)
                    router.push('/event')
                  }}
                  style={[styles.card, selected && styles.cardOn]}
                >
                  <Text style={styles.name}>{event.name}</Text>
                  {formatRange(event) ? <Text style={styles.meta}>{formatRange(event)}</Text> : null}
                  {event.location ? <Text style={styles.meta}>{event.location}</Text> : null}
                  <Text style={styles.selected}>{selected ? 'Open again' : 'Open event'}</Text>
                </Pressable>
              )
            })}
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.canvas },
  content: { padding: 16, paddingBottom: 32 },
  lead: { color: theme.muted, lineHeight: 22, fontSize: 16 },
  search: {
    marginTop: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.chipLine,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
    fontSize: 16,
    color: theme.ink,
  },
  spinner: { marginTop: 24 },
  error: { marginTop: 16, color: '#b91c1c', lineHeight: 22 },
  empty: { marginTop: 20, color: theme.muted, fontSize: 16 },
  section: { marginTop: 22, color: theme.navy, fontWeight: '700', fontSize: 13, letterSpacing: 0.4 },
  card: {
    marginTop: 12,
    backgroundColor: theme.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.line,
    minHeight: 72,
  },
  cardOn: { borderColor: theme.navy, backgroundColor: '#eff6ff' },
  name: { fontSize: 17, fontWeight: '700', color: theme.ink },
  meta: { marginTop: 4, color: theme.muted, lineHeight: 20 },
  selected: { marginTop: 8, color: theme.navy, fontWeight: '700' },
})
