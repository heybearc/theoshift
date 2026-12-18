import { Text } from 'react-native'
import { Redirect, useLocalSearchParams } from 'expo-router'
import StaffWebPage from '@/components/StaffWebPage'
import { useAuth } from '@/lib/auth'
import { isOversightRole } from '@/lib/roles'
import { useStaffEvents } from '@/lib/staffEvents'

function eventPath(eventId: string, section?: string) {
  if (section === 'volunteers') return `/events/${eventId}/volunteers`
  if (section === 'positions') return `/events/${eventId}/positions-next`
  return `/events/${eventId}`
}

export default function EventScreen() {
  const { staff } = useAuth()
  const { eventId } = useStaffEvents()
  const { section } = useLocalSearchParams<{ section?: string }>()
  if (!staff || !isOversightRole(staff.role)) return <Redirect href="/" />
  if (!eventId) return <Redirect href="/" />
  return <StaffWebPage path={eventPath(eventId, typeof section === 'string' ? section : undefined)} />
}
