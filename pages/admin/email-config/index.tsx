import { GetServerSideProps } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../api/auth/[...nextauth]'
import AdminLayout from '../../../components/AdminLayout'
import { useEffect, useState } from 'react'
import { notifyAlert } from '../../../lib/ui/toast'

type MailStatus = {
  configured: boolean
  gatewayUrl: string
  fromEmail: string
  fromName: string
  replyToEmail: string
}

export default function EmailConfigPage() {
  const [status, setStatus] = useState<MailStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/admin/email-config')
        const data = await response.json()
        if (data.success) setStatus(data.data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleTest = async () => {
    setTesting(true)
    try {
      const response = await fetch('/api/admin/email-config/test', { method: 'POST' })
      const data = await response.json()
      if (!data.success) throw new Error(data.error || 'Failed to send test email')
      notifyAlert(data.message || 'Test email sent successfully!')
    } catch (error) {
      console.error('Error sending test email:', error)
      notifyAlert('Failed to send test email. Check Cloudigan Mail on this server.')
    } finally {
      setTesting(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout title="Email Configuration" breadcrumbs={[{ label: 'Email Configuration' }]}>
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600">Loading email configuration...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout title="Email Configuration" breadcrumbs={[{ label: 'Email Configuration' }]}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-600">TheoShift sends mail through Cloudigan Mail.</p>
          <button
            onClick={handleTest}
            disabled={testing || !status?.configured}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
          >
            {testing ? 'Sending...' : 'Send Test Email'}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 space-y-3">
          <h3 className="text-lg font-semibold text-gray-900">Cloudigan Mail</h3>
          <p className="text-sm text-gray-600">
            Status: {status?.configured ? 'Ready' : 'Not configured on this server'}
          </p>
          <p className="text-sm text-gray-600">Gateway: {status?.gatewayUrl}</p>
          <p className="text-sm text-gray-600">
            From: {status?.fromName} &lt;{status?.fromEmail}&gt;
          </p>
          <p className="text-sm text-gray-600">Reply-To: {status?.replyToEmail}</p>
          <p className="text-sm text-gray-500">
            Replies go to the TheoShift shared mailbox. Gmail app passwords are no longer used.
          </p>
        </div>
      </div>
    </AdminLayout>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions)
  if (!session || session.user?.role !== 'ADMIN') {
    return { redirect: { destination: '/auth/signin', permanent: false } }
  }
  return { props: {} }
}
