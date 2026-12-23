import { ReactNode } from 'react'
import { useRouter } from 'next/router'
import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'
import packageJson from '../package.json'
import BottomNav from './BottomNav'

interface HelpLayoutProps {
  children: ReactNode
  title?: string
}

export default function HelpLayout({ children, title }: HelpLayoutProps) {
  const router = useRouter()
  const { data: session } = useSession()

  const handleSignOut = async () => {
    await signOut({ redirect: true })
    window.location.href = '/auth/signin'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="theoshift-site-header bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between md:h-16 md:py-0">
            <div className="flex items-center min-w-0">
              <Link href="/" className="flex items-center min-w-0">
                <img src="/logo.svg" alt="TheoShift Logo" width={40} height={40} className="h-10 w-10 shrink-0" />
                <div className="ml-3 min-w-0">
                  <h1 className="text-lg font-semibold text-gray-900 truncate">
                    {title || 'TheoShift'}
                  </h1>
                </div>
              </Link>
            </div>

            <div className="theoshift-help-nav-links flex flex-wrap items-center gap-2 md:gap-4">
              <Link
                href="/help"
                className={`text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium ${
                  router.pathname === '/help' ? 'text-blue-600 bg-blue-50' : ''
                }`}
              >
                Help Center
              </Link>
              <Link
                href="/release-notes"
                className={`text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium ${
                  router.pathname === '/release-notes' ? 'text-blue-600 bg-blue-50' : ''
                }`}
              >
                Release Notes
              </Link>
              <Link
                href="/help/feedback"
                className={`text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium ${
                  router.pathname === '/help/feedback' ? 'text-blue-600 bg-blue-50' : ''
                }`}
              >
                Send Feedback
              </Link>
              <Link
                href="/help/my-feedback"
                className={`text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium ${
                  router.pathname === '/help/my-feedback' ? 'text-blue-600 bg-blue-50' : ''
                }`}
              >
                My Feedback
              </Link>
            </div>

            <div className="theoshift-help-user-menu flex flex-wrap items-center gap-2 md:gap-4">
              {session?.user?.name && (
                <span className="text-sm text-gray-700">
                  Welcome, {session.user.name}
                </span>
              )}

              <Link
                href={session?.user?.role === 'ADMIN' ? '/admin' : '/events/select'}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Back to App
              </Link>

              <button
                onClick={handleSignOut}
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="theoshift-site-footer bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            <p>TheoShift v{packageJson.version}</p>
            <p className="mt-1">Volunteer Coordination Platform</p>
          </div>
        </div>
      </footer>

      {/* Bottom Navigation (Mobile Only) */}
      <BottomNav />
    </div>
  )
}
