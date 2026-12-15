import type { NextApiRequest, NextApiResponse } from 'next'
import { getApiSession } from '@/lib/apiSession'
import { gifFileUrl } from '@/lib/gifSearch'

const MAX_BYTES = 2_000_000

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }
  const session = await getApiSession(req, res)
  if (!session?.user?.email) {
    return res.status(401).json({ success: false, error: 'Sign in to view this GIF' })
  }
  const file = gifFileUrl(typeof req.query.url === 'string' ? req.query.url : '')
  if (!file) return res.status(400).json({ success: false, error: 'That GIF is not available' })
  try {
    const response = await fetch(file, { cache: 'no-store' })
    if (!response.ok) return res.status(502).json({ success: false, error: 'That GIF could not be loaded' })
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > MAX_BYTES) {
      return res.status(400).json({ success: false, error: 'That GIF is too large' })
    }
    const headerType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const mime = headerType.startsWith('image/') ? headerType : file.endsWith('.webp') ? 'image/webp' : 'image/gif'
    res.setHeader('Content-Type', mime)
    res.setHeader('Cache-Control', 'private, max-age=86400')
    return res.status(200).send(bytes)
  } catch (error) {
    console.error('GIF file error:', error)
    return res.status(502).json({ success: false, error: 'That GIF could not be loaded' })
  }
}
