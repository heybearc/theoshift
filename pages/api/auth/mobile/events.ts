import type { NextApiRequest, NextApiResponse } from 'next'
import { getUserEvents } from '@/lib/eventAccess'
import { verifyStaffToken } from '@/lib/mobileSession'

function bearer(req: NextApiRequest): string {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) return ''
  return header.slice('Bearer '.length).trim()
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const staff = verifyStaffToken(bearer(req))
  if (!staff) {
    return res.status(401).json({ success: false, error: 'Sign in as oversight' })
  }

  try {
    const events = await getUserEvents(staff.sub)
    return res.status(200).json({
      success: true,
      data: {
        events: events.map((event) => ({
          id: event.id,
          name: event.name,
          status: event.status,
          startDate: event.startDate,
          endDate: event.endDate,
          eventType: event.eventType,
          location: event.location || event.venue || '',
        })),
      },
    })
  } catch (error) {
    console.error('Mobile oversight events error:', error)
    return res.status(500).json({ success: false, error: 'Could not load events' })
  }
}
