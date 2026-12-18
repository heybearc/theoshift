import { createContext, useContext, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store'
import { apiRequest } from './api'
import { useAuth } from './auth'
import { isOversightRole } from './roles'

const EVENT_KEY = 'theoshift.staffEvent'

export type StaffEvent = {
  id: string
  name: string
  status: string
  startDate: string | null
  endDate: string | null
  eventType: string
  location: string
}

type StaffEventsValue = {
  events: StaffEvent[]
  eventId: string | null
  event: StaffEvent | null
  loading: boolean
  error: string
  setEventId: (id: string) => void
  reload: () => void
  ready: boolean
}

const StaffEventsContext = createContext<StaffEventsValue | null>(null)

function prefer(events: StaffEvent[], stored: string | null) {
  if (stored && events.some((event) => event.id === stored)) return stored
  const current = events.find((event) => event.status === 'CURRENT')
  if (current) return current.id
  const upcoming = events.find((event) => event.status === 'UPCOMING')
  return upcoming?.id || events[0]?.id || null
}

export function StaffEventsProvider({ children }: { children: React.ReactNode }) {
  const { staff, staffToken, apiBase } = useAuth()
  const oversight = Boolean(staff && isOversightRole(staff.role))
  const [events, setEvents] = useState<StaffEvent[]>([])
  const [eventId, setEventIdState] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!oversight || !staffToken) {
      setEvents([])
      setEventIdState(null)
      setLoading(false)
      setReady(true)
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')
    void (async () => {
      try {
        const [result, stored] = await Promise.all([
          apiRequest<{ data: { events: StaffEvent[] } }>(apiBase, '/api/auth/mobile/events', { token: staffToken }),
          SecureStore.getItemAsync(EVENT_KEY),
        ])
        if (cancelled) return
        const list = result.data?.events || []
        setEvents(list)
        setEventIdState(prefer(list, stored))
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load events')
      } finally {
        if (!cancelled) {
          setLoading(false)
          setReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [oversight, staffToken, apiBase, reloadKey])

  function setEventId(id: string) {
    setEventIdState(id)
    void SecureStore.setItemAsync(EVENT_KEY, id)
  }

  const event = events.find((item) => item.id === eventId) || null

  return (
    <StaffEventsContext.Provider
      value={{
        events,
        eventId,
        event,
        loading,
        error,
        setEventId,
        reload: () => setReloadKey((value) => value + 1),
        ready,
      }}
    >
      {children}
    </StaffEventsContext.Provider>
  )
}

export function useStaffEvents() {
  const value = useContext(StaffEventsContext)
  if (!value) throw new Error('useStaffEvents must be used within StaffEventsProvider')
  return value
}
