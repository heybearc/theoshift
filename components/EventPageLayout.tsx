import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import EventLayout from './EventLayout'
import { useModuleConfig } from '../contexts/TemplateContext'
import { VolunteerText } from './DynamicText'
import dynamic from 'next/dynamic'
import { useSession } from 'next-auth/react'
import { canSimulateVolunteerRole, getViewAsVolunteerId, setViewAsVolunteerId } from '@/lib/viewAsClient'
import { eventPositionsHref } from '../lib/eventPositionsHref'
import { appPrompt } from '../lib/ui/prompt'

const EventQRCode = dynamic(() => import('./EventQRCode'), { ssr: false })

interface EventPageLayoutProps {
  children: ReactNode
  event: {
    id: string
    name: string
    status: string
    eventType?: string
    startDate?: string
  }
  currentPage:
    | 'overview'
    | 'positions'
    | 'volunteers'
    | 'count-times'
    | 'lanyards'
    | 'ivs'
    | 'documents'
    | 'chat'
    | 'permissions'
    | 'edit'
  canEdit?: boolean
  canDelete?: boolean
  canManagePermissions?: boolean
  onStatusChange?: (status: string) => void
  onExport?: () => void
  onDelete?: () => void
}

export default function EventPageLayout({
  children,
  event,
  currentPage,
  canEdit = false,
  canDelete = false,
  canManagePermissions = false,
  onStatusChange,
  onExport,
  onDelete
}: EventPageLayoutProps) {
  const moduleConfig = useModuleConfig()
  const router = useRouter()
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isSmallScreen, setIsSmallScreen] = useState(false)
  const [legacyApp, setLegacyApp] = useState(false)
  const { data: session } = useSession()
  const [viewAsVolunteerId, setViewAsVolunteerIdState] = useState<string | null>(null)
  const [viewAsSelection, setViewAsSelection] = useState('')
  const [viewAsError, setViewAsError] = useState('')
  const [viewAsStarting, setViewAsStarting] = useState(false)
  const [eventVolunteers, setEventVolunteers] = useState<Array<{ id: string; name: string }>>([])
  const canViewAs = canSimulateVolunteerRole(session?.user?.role)

  const isCountTimesEnabled = moduleConfig?.countTimes === true
  const isLanyardsEnabled = moduleConfig?.lanyards === true
  const isIVSEnabled = moduleConfig?.ivsModule === true
  const isPositionsEnabled = moduleConfig?.positions !== false
  const isDocumentsEnabled = moduleConfig?.documents !== false
  const getStatusBadge = (status: string) => {
    const statusColors = {
      DRAFT: 'bg-gray-100 text-gray-800',
      UPCOMING: 'bg-yellow-100 text-yellow-800',
      CURRENT: 'bg-green-100 text-green-800',
      PUBLISHED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      COMPLETED: 'bg-blue-100 text-blue-800',
      ARCHIVED: 'bg-gray-100 text-gray-800'
    }
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
  }

  useEffect(() => {
    setViewAsVolunteerIdState(getViewAsVolunteerId())
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(max-width: 1023px)') // < lg
    const sync = () => setIsSmallScreen(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    const root = document.documentElement
    setLegacyApp(root.classList.contains('theoshift-app') && !root.classList.contains('theoshift-app-menu'))
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    if (!canViewAs) return
    fetch(`/api/events/${event.id}/volunteers`)
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setEventVolunteers((data.volunteers || []).map((v: { id: string; name?: string; firstName?: string; lastName?: string }) => ({
            id: v.id,
            name: v.name || `${v.firstName || ''} ${v.lastName || ''}`.trim() || 'Volunteer',
          })))
        }
      })
      .catch(() => undefined)
  }, [canViewAs, event.id])

  const eventTabs: Array<{ id: EventPageLayoutProps['currentPage']; label: ReactNode; menuLabel: string; href: string }> = [
    { id: 'overview', label: 'Overview', menuLabel: 'Overview', href: `/events/${event.id}` },
    ...(isPositionsEnabled
      ? [{ id: 'positions' as const, label: '📋 Positions', menuLabel: 'Positions', href: eventPositionsHref(event.id) }]
      : []),
    {
      id: 'volunteers',
      label: (
        <>
          👥 <VolunteerText plural />
        </>
      ),
      menuLabel: 'Volunteers',
      href: `/events/${event.id}/volunteers`
    },
    ...(isCountTimesEnabled
      ? [{ id: 'count-times' as const, label: '📊 Count Times', menuLabel: 'Count Times', href: `/events/${event.id}/count-times` }]
      : []),
    ...(isLanyardsEnabled
      ? [{ id: 'lanyards' as const, label: '🏷️ Lanyards', menuLabel: 'Lanyards', href: `/events/${event.id}/lanyards` }]
      : []),
    ...(isIVSEnabled ? [{ id: 'ivs' as const, label: 'IVS Module', menuLabel: 'IVS', href: `/events/${event.id}/ivs` }] : []),
    ...(isDocumentsEnabled
      ? [{ id: 'documents' as const, label: '📄 Documents', menuLabel: 'Documents', href: `/events/${event.id}/documents` }]
      : []),
    { id: 'chat', label: '💬 Chat', menuLabel: 'Chat', href: `/events/${event.id}/chat` },
    ...(canManagePermissions
      ? [{ id: 'permissions' as const, label: '🔐 Permissions', menuLabel: 'Permissions', href: `/events/${event.id}/permissions` }]
      : [])
  ]

  useEffect(() => {
    const bridge = (window as Window & { ReactNativeWebView?: { postMessage: (body: string) => void } }).ReactNativeWebView
    if (!bridge) return
    const actions = [
      ...(canEdit ? [{ id: 'settings', label: 'Settings', href: `/events/${event.id}/edit` }] : []),
      { id: 'qr', label: 'Event QR code', action: 'qr' },
      ...(canViewAs ? [{ id: 'view-as', label: 'View as a volunteer', action: 'view-as' }] : []),
      ...(canDelete ? [{ id: 'delete', label: 'Delete event', action: 'delete' }] : []),
    ]
    bridge.postMessage(
      JSON.stringify({
        type: 'event-menu',
        current: currentPage,
        items: eventTabs.map((tab) => ({ id: tab.id, label: tab.menuLabel, href: tab.href })),
        actions,
      })
    )
  }, [
    event.id,
    currentPage,
    canEdit,
    canManagePermissions,
    canViewAs,
    canDelete,
    isPositionsEnabled,
    isCountTimesEnabled,
    isLanyardsEnabled,
    isIVSEnabled,
    isDocumentsEnabled,
  ])

  return (
    <EventLayout
      title={event.name}
      hideTitle={true}
      selectedEvent={{
        id: event.id,
        name: event.name,
        status: (event.status || 'DRAFT').toLowerCase() as any
      }}
    >
      <div className="space-y-6">
        {canViewAs && (
          <div className="theoshift-view-as flex flex-col gap-2 w-full min-w-0">
            <label className="text-sm font-medium text-gray-700" htmlFor="theoshift-view-as-select">
              View as volunteer
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              id="theoshift-view-as-select"
              value={viewAsSelection}
              onChange={(e) => {
                setViewAsSelection(e.target.value)
                setViewAsError('')
              }}
              className="w-full sm:flex-1 min-w-0 px-3 py-2 min-h-[44px] border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="">Choose a volunteer...</option>
              {eventVolunteers.map((volunteer) => (
                <option key={volunteer.id} value={volunteer.id}>
                  {volunteer.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!viewAsSelection || viewAsStarting}
              onClick={async () => {
                if (!viewAsSelection) {
                  setViewAsError('Choose a volunteer first.')
                  return
                }
                setViewAsStarting(true)
                setViewAsError('')
                try {
                  const response = await fetch('/api/admin/view-as', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ volunteerId: viewAsSelection, eventId: event.id })
                  })
                  const data = await response.json().catch(() => null)
                  if (response.ok && data?.success) {
                    setViewAsVolunteerId(viewAsSelection)
                    setViewAsVolunteerIdState(viewAsSelection)
                    router.push(`/volunteer/dashboard?eventId=${event.id}&viewAsVolunteerId=${viewAsSelection}`)
                    return
                  }
                  setViewAsError(data?.error || 'Could not start view-as.')
                } catch {
                  setViewAsError('Could not start view-as.')
                } finally {
                  setViewAsStarting(false)
                }
              }}
              className="w-full sm:w-auto shrink-0 px-3 py-2 min-h-[44px] bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white rounded-lg text-sm font-semibold touch-manipulation"
            >
              {viewAsStarting ? 'Starting…' : 'Start View-As'}
            </button>
            </div>
            {eventVolunteers.length === 0 ? (
              <p className="text-sm text-gray-600">No volunteers are linked to this event yet.</p>
            ) : null}
            {viewAsError ? <p className="text-sm text-red-700">{viewAsError}</p> : null}
          </div>
        )}

        {viewAsVolunteerId && (
          <div className="bg-amber-100 border border-amber-300 rounded-lg p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-amber-900 font-medium min-w-0">
              View-as-volunteer simulation is active (read-only mode). All write actions are blocked.
            </p>
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/view-as?eventId=${event.id}`, { method: 'DELETE' })
                setViewAsVolunteerId(null)
                setViewAsVolunteerIdState(null)
              }}
              className="w-full sm:w-auto shrink-0 px-3 py-2 min-h-[44px] bg-amber-700 text-white rounded text-sm"
            >
              Exit Simulation
            </button>
          </div>
        )}

        <div className="theoshift-phone-bar border-b border-gray-200 pb-2">
          <div className="min-w-0">
            <div className="text-xs text-gray-500">This event</div>
            <div className="text-sm font-semibold text-gray-900 truncate">
              {eventTabs.find((tab) => tab.id === currentPage)?.menuLabel || 'Section'}
            </div>
          </div>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Event menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[44px] bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-800 touch-manipulation"
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <div className={`theoshift-event-chrome space-y-3 ${menuOpen ? 'is-open' : ''}`}>
        {/* Action Toolbar */}
        <div className="theoshift-event-toolbar flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
          <div className="flex flex-wrap items-center gap-2">
          <EventQRCode eventId={event.id} eventName={event.name} />

          {/* Status Actions */}
          {event.status === 'UPCOMING' && onStatusChange && (
            <button
              type="button"
              onClick={() => onStatusChange('CURRENT')}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[44px] bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-colors touch-manipulation"
            >
              🚀 Start Event
            </button>
          )}
          {event.status === 'CURRENT' && onStatusChange && (
            <button
              type="button"
              onClick={() => onStatusChange('COMPLETED')}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors touch-manipulation"
            >
              ✅ Complete Event
            </button>
          )}

          {canEdit && (
            <Link
              href={`/events/${event.id}/edit`}
              className="inline-flex items-center justify-center px-3 py-2 min-h-[44px] bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors touch-manipulation"
            >
              ⚙️ Settings
            </Link>
          )}
          </div>

          {/* More Actions Dropdown - Only show if there are actions available */}
          {(onExport || (event.status === 'COMPLETED' && onStatusChange)) && (
            <div className="relative w-full sm:w-auto lg:ml-auto flex justify-end min-w-0">
              <button
                type="button"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] w-full sm:w-auto bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors touch-manipulation"
              >
                ⋯ More
              </button>
              {showMoreMenu && (
                <div className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                  {onExport && (
                    <button
                      type="button"
                      onClick={() => {
                        onExport()
                        setShowMoreMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 min-h-[44px] text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 touch-manipulation"
                    >
                      <span>📥</span>
                      <span>Export Data</span>
                    </button>
                  )}
                  {event.status === 'COMPLETED' && onStatusChange && (
                    <button
                      type="button"
                      onClick={() => {
                        onStatusChange('ARCHIVED')
                        setShowMoreMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 min-h-[44px] text-sm text-yellow-700 hover:bg-yellow-50 flex items-center gap-2 touch-manipulation"
                    >
                      <span>📦</span>
                      <span>Archive Event</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tab Navigation - Workflow Order */}
        {!(isSmallScreen || legacyApp) ? (
          <div className="theoshift-section-nav -mx-3 sm:mx-0 border-b border-gray-200 overflow-x-auto theoshift-x-scroll">
            <nav className="flex gap-1 min-w-max px-3 sm:px-0 pb-0.5" aria-label="Event sections">
              <Link
                href={`/events/${event.id}`}
                className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                  currentPage === 'overview'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                }`}
              >
                Overview
              </Link>
              {isPositionsEnabled && (
                <Link
                  href={eventPositionsHref(event.id)}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'positions'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  📋 Positions
                </Link>
              )}
              <Link
                href={`/events/${event.id}/volunteers`}
                prefetch={false}
                className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                  currentPage === 'volunteers'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                }`}
              >
                👥 <VolunteerText plural />
              </Link>
              {isCountTimesEnabled && (
                <Link
                  href={`/events/${event.id}/count-times`}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'count-times'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  📊 Count Times
                </Link>
              )}
              {isLanyardsEnabled && (
                <Link
                  href={`/events/${event.id}/lanyards`}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'lanyards'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  🏷️ Lanyards
                </Link>
              )}
              {isIVSEnabled && (
                <Link
                  href={`/events/${event.id}/ivs`}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'ivs'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  IVS Module
                </Link>
              )}
              {isDocumentsEnabled && (
                <Link
                  href={`/events/${event.id}/documents`}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'documents'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  📄 Documents
                </Link>
              )}
              <Link
                href={`/events/${event.id}/chat`}
                className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                  currentPage === 'chat'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                }`}
              >
                💬 Chat
              </Link>
              {canManagePermissions && (
                <Link
                  href={`/events/${event.id}/permissions`}
                  className={`flex-shrink-0 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap min-h-[44px] flex items-center touch-manipulation ${
                    currentPage === 'permissions'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:border-gray-300 border-b-2 border-transparent'
                  }`}
                >
                  🔐 Permissions
                </Link>
              )}
            </nav>
          </div>
        ) : (
          <nav className="theoshift-section-nav flex flex-col" aria-label="Event sections">
            {eventTabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-3 min-h-[44px] text-sm border-b border-gray-100 touch-manipulation ${
                  currentPage === tab.id ? 'text-blue-700 font-semibold bg-blue-50' : 'text-gray-700'
                }`}
              >
                {tab.menuLabel}
              </Link>
            ))}
          </nav>
        )}
        </div>

        {/* Page Content */}
        {children}

        {canDelete ? (
          <div className="pt-2">
            <button
              type="button"
              data-app-action="delete"
              onClick={async () => {
                if (onDelete) {
                  onDelete()
                  return
                }
                const userInput = await appPrompt({
                  title: 'Delete event permanently?',
                  message: `This will permanently delete "${event.name}" and all related data. This action cannot be undone.`,
                  requiredValue: 'DELETE',
                  inputLabel: 'Type DELETE to confirm',
                  confirmLabel: 'Delete event',
                  tone: 'danger',
                })
                if (userInput !== 'DELETE') return
                const response = await fetch(`/api/events/${event.id}`, {
                  method: 'DELETE',
                  credentials: 'include',
                })
                const data = await response.json().catch(() => null)
                if (response.ok && data?.success) {
                  const bridge = (window as Window & { ReactNativeWebView?: { postMessage: (body: string) => void } }).ReactNativeWebView
                  bridge?.postMessage(JSON.stringify({ type: 'event-deleted' }))
                  router.push('/events')
                  return
                }
                window.alert(data?.error || 'Failed to delete event')
              }}
              className="w-full min-h-[48px] px-4 py-3 rounded-lg border border-red-300 bg-red-50 text-red-700 text-base font-semibold touch-manipulation"
            >
              Delete event
            </button>
          </div>
        ) : null}
      </div>
    </EventLayout>
  )
}
