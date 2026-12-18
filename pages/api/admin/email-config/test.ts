import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]'
import { mailGatewayConfigured, mailGatewayFrom } from '@/lib/mail-gateway'
import { sendEmail } from '@/lib/email'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const session = await getServerSession(req, res, authOptions)

  if (!session || session.user?.role !== 'ADMIN') {
    return res.status(401).json({ success: false, error: 'Unauthorized' })
  }

  if (!mailGatewayConfigured()) {
    return res.status(503).json({
      success: false,
      error: 'Cloudigan Mail is not configured on this server',
    })
  }

  try {
    const from = mailGatewayFrom()
    const testEmail = session.user.email || from.fromEmail

    await sendEmail({
      to: testEmail,
      subject: 'TheoShift - Test Email',
      text: 'This is a test email from TheoShift. If you received this, Cloudigan Mail is working.',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Email Configuration Test</h2>
          <p>This is a test email from <strong>TheoShift</strong>.</p>
          <p>If you received this message, Cloudigan Mail is working correctly.</p>
          <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 14px;">
            From: ${from.fromName} &lt;${from.fromEmail}&gt;<br>
            Sent: ${new Date().toLocaleString()}
          </p>
        </div>
      `,
    })

    return res.json({
      success: true,
      message: `Test email sent successfully to ${testEmail}!`,
      details: {
        to: testEmail,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: `Failed to send test email: ${error.message}`,
    })
  }
}
