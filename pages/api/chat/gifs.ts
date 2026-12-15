import type { NextApiRequest, NextApiResponse } from 'next'
import { getApiSession } from '@/lib/apiSession'
import { parseGifSearch } from '@/lib/gifSearch'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }
  const session = await getApiSession(req, res)
  if (!session?.user?.email) {
    return res.status(401).json({ success: false, error: 'Sign in to search GIFs' })
  }
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (!q) return res.status(200).json({ success: true, data: { gifs: [] } })
  try {
    const url = new URL('https://gifjif.com/api/search')
    url.searchParams.set('q', q.slice(0, 80))
    url.searchParams.set('limit', '12')
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) {
      return res.status(502).json({ success: false, error: 'GIF search is unavailable' })
    }
    const payload = await response.json().catch(() => ({}))
    return res.status(200).json({ success: true, data: { gifs: parseGifSearch(payload) } })
  } catch (error) {
    console.error('GIF search error:', error)
    return res.status(502).json({ success: false, error: 'GIF search is unavailable' })
  }
}
