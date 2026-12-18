import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'
import { mailGatewayConfigured, mailGatewayFrom } from '@/lib/mail-gateway'

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)

  if (!session || session.user?.role !== 'ADMIN') {
    return res.status(401).json({ success: false, error: 'Unauthorized' })
  }

  if (req.method === 'GET') {
    const from = mailGatewayFrom()
    return res.json({
      success: true,
      data: {
        provider: 'cloudigan-mail',
        configured: mailGatewayConfigured(),
        gatewayUrl: process.env.MAIL_GATEWAY_URL || 'https://mail.cloudigan.net',
        fromEmail: from.fromEmail,
        fromName: from.fromName,
        replyToEmail: from.replyTo,
      },
    })
  }

  if (req.method === 'POST') {
    return res.status(400).json({
      success: false,
      error: 'TheoShift mail is sent through Cloudigan Mail. The shared mailbox is set on the server.',
    })
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

export default handler

