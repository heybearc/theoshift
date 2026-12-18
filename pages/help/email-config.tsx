import { GetServerSideProps } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]'
import HelpLayout from '../../components/HelpLayout'

interface EmailConfigHelpProps {
  userRole: string
}

export default function EmailConfigHelp({ userRole }: EmailConfigHelpProps) {
  return (
    <HelpLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">📧 Email Configuration</h1>
        
        <div className="prose max-w-none">
          <p className="text-lg text-gray-700 mb-6">
            TheoShift sends invitations, sign-in links, and assignment notices through Cloudigan Mail.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-blue-900 mb-3">🔐 Admin Only Feature</h2>
            <p className="text-blue-800">
              Email configuration is only available to administrators. Contact your system administrator if you need email settings adjusted.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">Cloudigan Mail</h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <p className="text-gray-700 mb-4">
              The shared mailbox is set on the server. Gmail app passwords are not used.
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li><strong>Gateway:</strong> https://mail.cloudigan.net</li>
              <li><strong>From:</strong> TheoShift Team &lt;theoshift@cloudigan.com&gt;</li>
              <li><strong>Reply-To:</strong> theoshift@cloudigan.com</li>
            </ul>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">Email Templates</h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <p className="text-gray-700 mb-3">
              TheoShift sends several types of emails:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li><strong>User Invitations:</strong> Sent when inviting new users to the system</li>
              <li><strong>Assignment Notifications:</strong> Sent when volunteers are assigned to positions</li>
              <li><strong>Assignment Confirmations:</strong> Sent when volunteers confirm or decline assignments</li>
              <li><strong>Feedback Notifications:</strong> Sent to admins when users submit feedback</li>
            </ul>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">Testing Email Configuration</h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <ol className="list-decimal list-inside text-gray-700 space-y-2">
              <li>Open Admin → Email Configuration</li>
              <li>Send a test email</li>
              <li>Confirm it arrives from theoshift@cloudigan.com</li>
            </ol>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">Troubleshooting</h2>
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Emails Not Sending</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
              <li>Confirm Cloudigan Mail is configured on this server</li>
              <li>Send a test email from Admin → Email Configuration</li>
              <li>Check the gateway health at https://mail.cloudigan.net/health</li>
            </ul>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">Emails Going to Spam</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Mail is sent from the cloudigan.com shared mailbox</li>
              <li>Ask the recipient to check spam if the message is missing</li>
            </ul>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">⚠️ Security Note</h3>
            <p className="text-yellow-800">
              The mail gateway key stays on the server. Do not put it in the admin email page.
            </p>
          </div>
        </div>
      </div>
    </HelpLayout>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions)

  if (!session) {
    return {
      redirect: {
        destination: '/auth/signin',
        permanent: false,
      },
    }
  }

  if (session.user?.role !== 'ADMIN') {
    return {
      redirect: {
        destination: '/help',
        permanent: false,
      },
    }
  }

  return {
    props: {
      userRole: session.user?.role || 'VOLUNTEER',
    },
  }
}
