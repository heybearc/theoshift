import { Text } from 'react-native'
import StaffWebPage, { PickEvent } from '@/components/StaffWebPage'
import { useAuth } from '@/lib/auth'
import { isOversightRole } from '@/lib/roles'
import { useStaffEvents } from '@/lib/staffEvents'

export default function VolunteersScreen() {
  const { staff } = useAuth()
  const { eventId } = useStaffEvents()
  if (!staff || !isOversightRole(staff.role)) return <Text />
  if (!eventId) return <PickEvent />
  return <StaffWebPage path={`/events/${eventId}/volunteers`} />
}
