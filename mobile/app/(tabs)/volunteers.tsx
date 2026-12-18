import { Redirect } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { isOversightRole } from '@/lib/roles'
import { useStaffEvents } from '@/lib/staffEvents'

export default function VolunteersScreen() {
  const { staff } = useAuth()
  const { eventId, ready } = useStaffEvents()
  if (!staff || !isOversightRole(staff.role)) return <Redirect href="/" />
  if (!ready) return null
  if (!eventId) return <Redirect href="/" />
  return <Redirect href={{ pathname: '/event', params: { section: 'volunteers' } }} />
}
