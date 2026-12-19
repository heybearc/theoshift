import { GetServerSideProps } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../api/auth/[...nextauth]'
import EventPageWrapper from '../../../components/EventPageWrapper'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { notifyAlert, toast } from '../../../lib/ui/toast'
import { appConfirm, appConfirmMessage } from '../../../lib/ui/confirm'
import PhoneInput from '../../../components/PhoneInput'

interface Lanyard {
  id: string
  badgeNumber: string
  status: string
  notes?: string
  isCheckedOut: boolean
  checkedOutTo?: string
  checkedOutAt?: string
  checkedInAt?: string
  createdAt: string
  updatedAt: string
  checkouts: Array<{
    id: string
    checkedOutTo: string
    phone: string | null
    checkedOutAt: string
    checkedInAt: string | null
  }>
}

interface Event {
  id: string
  name: string
  eventType: string
  startDate: string
  endDate: string
  status: string
}

interface Volunteer {
  id: string
  users: {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    phone?: string
  }
  role?: string
}

interface LanyardSettings {
  id: string
  totalLanyards: number
  availableLanyards: number
  isActive: boolean
}

interface LanyardStats {
  total: number
  available: number
  checkedOut: number
}

interface EventLanyardsPageProps {
  eventId: string
  event: Event
  lanyards: Lanyard[]
  attendants: Volunteer[]
  lanyardSettings: LanyardSettings | null
  stats: LanyardStats
  canEdit: boolean
  canDelete: boolean
  canManagePermissions: boolean
  moduleConfig?: any
  terminology?: any
}

function sameBadge(badge: string, query: string) {
  const left = badge.trim().toLowerCase()
  const right = query.trim().toLowerCase()
  if (left === right) return true
  const digits = (value: string) => value.replace(/\D/g, '')
  const a = digits(left)
  const b = digits(right)
  if (!a || !b) return false
  return parseInt(a, 10) === parseInt(b, 10)
}

function whenLabel(value: string | null) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function BadgeHistory({ lanyards, query }: { lanyards: Lanyard[]; query: string }) {
  const match = lanyards.find((lanyard) => sameBadge(lanyard.badgeNumber, query))
  if (!match) {
    return <p className="mt-3 text-sm text-gray-600">No badge matches {query.trim()}.</p>
  }
  return (
    <div className="mt-4">
      <p className="text-sm font-medium text-gray-900">
        Badge {match.badgeNumber}
        {match.isCheckedOut ? ` is out to ${match.checkedOutTo || 'someone'}` : ' is available'}
      </p>
      {match.checkouts.length === 0 ? (
        <p className="mt-2 text-sm text-gray-600">No checkout has been recorded for this badge yet.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {match.checkouts.map((checkout) => (
            <li key={checkout.id} className="text-sm text-gray-800">
              <span className="font-medium">{checkout.checkedOutTo}</span>
              {checkout.phone ? ` · ${checkout.phone}` : ''}
              {' · '}
              {whenLabel(checkout.checkedOutAt)}
              {checkout.checkedInAt ? ` to ${whenLabel(checkout.checkedInAt)}` : ' · still out'}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function EventLanyardsPage({ eventId, event, lanyards, attendants, lanyardSettings, stats, canEdit, canDelete, canManagePermissions, moduleConfig, terminology }: EventLanyardsPageProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCheckOutModal, setShowCheckOutModal] = useState(false)
  const [selectedLanyardId, setSelectedLanyardId] = useState<string>('')
  const [selectedAttendant, setSelectedAttendant] = useState<Volunteer | null>(null)
  const [attendantSearch, setAttendantSearch] = useState('')
  const [showAttendantDropdown, setShowAttendantDropdown] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showBulkForm, setShowBulkForm] = useState(false)
  const [editingLanyard, setEditingLanyard] = useState<Lanyard | null>(null)
  const [badgeLookup, setBadgeLookup] = useState('')
  const [showTrackingSheet, setShowTrackingSheet] = useState(false)
  
  // PDF Export Header Fields
  const [exportInfo, setExportInfo] = useState({
    circuitConvention: '',
    departmentOverseerName: '',
    phone: '',
    lanyardsReceivedBy: '',
    lanyardsReturnedTo: '',
    lanyardsToRecover: ''
  })
  const [formData, setFormData] = useState({
    badgeNumber: '',
    notes: ''
  })
  const [bulkData, setBulkData] = useState({
    startNumber: 1,
    endNumber: 10,
    prefix: '',
    notes: ''
  })

  const handleCreateLanyard = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch(`/api/event-lanyards/${eventId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ badgeNumber: '', notes: '' })
        setShowCreateForm(false)
        router.reload() // Refresh page to show updated data
      } else {
        setError('Failed to create lanyard')
      }
    } catch (error) {
      setError('Error creating lanyard')
      console.error('Error:', error)
    }
  }

  const handleEditLanyard = (lanyard: Lanyard) => {
    setEditingLanyard(lanyard)
    setFormData({
      badgeNumber: lanyard.badgeNumber,
      notes: lanyard.notes || ''
    })
    setShowCreateForm(true)
  }

  const handleUpdateLanyard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLanyard) return
    
    try {
      const response = await fetch(`/api/event-lanyards/${eventId}/${editingLanyard.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ badgeNumber: '', notes: '' })
        setShowCreateForm(false)
        setEditingLanyard(null)
        router.reload() // Refresh page to show updated data
      } else {
        setError('Failed to update lanyard')
      }
    } catch (error) {
      setError('Error updating lanyard')
      console.error('Error:', error)
    }
  }

  const handleDeleteLanyard = async (lanyardId: string) => {
    if (!(await appConfirmMessage('Are you sure you want to delete this lanyard?'))) return
    
    try {
      const response = await fetch(`/api/event-lanyards/${eventId}/${lanyardId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.reload() // Refresh page to show updated data
      } else {
        setError('Failed to delete lanyard')
      }
    } catch (error) {
      setError('Error deleting lanyard')
      console.error('Error:', error)
    }
  }

  const handleCheckOut = (lanyardId: string) => {
    setSelectedLanyardId(lanyardId)
    setShowCheckOutModal(true)
    setSelectedAttendant(null)
    setAttendantSearch('')
    setShowAttendantDropdown(false)
  }

  const confirmCheckOut = async () => {
    if (!selectedAttendant || !selectedLanyardId) return

    try {
      const attendantName = `${selectedAttendant.users.firstName} ${selectedAttendant.users.lastName}`
      const response = await fetch(`/api/event-lanyards/${eventId}/${selectedLanyardId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'CHECKED_OUT',
          isCheckedOut: true,
          checkedOutTo: attendantName,
          checkedOutAt: new Date().toISOString(),
          notes: selectedAttendant.users.phone || ''
        }),
      })

      if (response.ok) {
        setShowCheckOutModal(false)
        router.reload() // Refresh page to show updated data
      } else {
        setError('Failed to check out lanyard')
      }
    } catch (error) {
      setError('Error checking out lanyard')
      console.error('Error:', error)
    }
  }

  const handleCheckIn = async (lanyardId: string) => {
    try {
      const response = await fetch(`/api/event-lanyards/${eventId}/${lanyardId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'AVAILABLE',
          isCheckedOut: false,
          checkedOutTo: null,
          checkedOutAt: null,
          checkedInAt: new Date().toISOString(),
          notes: null
        }),
      })

      if (response.ok) {
        router.reload() // Refresh page to show updated data
      } else {
        setError('Failed to check in lanyard')
      }
    } catch (error) {
      setError('Error checking in lanyard')
      console.error('Error:', error)
    }
  }

  const handleBulkCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const { startNumber, endNumber, prefix, notes } = bulkData
      const results: { success: boolean; badgeNumber: string; error?: string }[] = []
      
      // Create lanyards sequentially to maintain order and avoid race conditions
      for (let i = startNumber; i <= endNumber; i++) {
        const badgeNumber = prefix ? `${prefix}${i}` : i.toString()
        
        try {
          const response = await fetch(`/api/event-lanyards/${eventId}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              badgeNumber,
              notes
            }),
          })

          if (response.ok) {
            results.push({ success: true, badgeNumber })
          } else {
            const errorData = await response.json()
            results.push({ 
              success: false, 
              badgeNumber, 
              error: errorData.error || 'Unknown error' 
            })
          }
        } catch (error) {
          results.push({ 
            success: false, 
            badgeNumber, 
            error: error instanceof Error ? error.message : 'Network error' 
          })
        }
      }

      const successCount = results.filter(r => r.success).length
      const failedResults = results.filter(r => !r.success)
      
      if (successCount > 0) {
        setBulkData({ startNumber: 1, endNumber: 10, prefix: '', notes: '' })
        setShowBulkForm(false)
        router.reload() // Refresh page to show updated data
        
        let message = `Successfully created ${successCount} lanyards`
        if (failedResults.length > 0) {
          message += `\n\nFailed to create ${failedResults.length} lanyards:`
          failedResults.forEach(result => {
            message += `\n- ${result.badgeNumber}: ${result.error}`
          })
        }
        notifyAlert(message)
      } else {
        setError('Failed to create any lanyards')
        console.error('All lanyard creation failed:', results)
      }
    } catch (error) {
      setError('Error creating bulk lanyards')
      console.error('Error:', error)
    }
  }

  const resetForm = () => {
    setFormData({ badgeNumber: '', notes: '' })
    setShowCreateForm(false)
    setShowBulkForm(false)
    setEditingLanyard(null)
  }

  const getStatusBadge = (status: string) => {
    const statusColors = {
      AVAILABLE: 'bg-green-100 text-green-800',
      CHECKED_OUT: 'bg-blue-100 text-blue-800',
      LOST: 'bg-red-100 text-red-800',
      DAMAGED: 'bg-yellow-100 text-yellow-800'
    }
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <EventPageWrapper
        event={event}
        currentPage="lanyards"
        canEdit={canEdit}
        canDelete={canDelete}
        canManagePermissions={canManagePermissions}
        moduleConfig={moduleConfig}
        terminology={terminology}
      >
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </EventPageWrapper>
    )
  }

  if (error) {
    return (
      <EventPageWrapper
        event={event}
        currentPage="lanyards"
        canEdit={canEdit}
        canDelete={canDelete}
        canManagePermissions={canManagePermissions}
        moduleConfig={moduleConfig}
        terminology={terminology}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border-l-4 border-red-400 p-6 rounded-lg shadow-sm">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-lg font-semibold text-red-800 mb-2">
                  Unable to Load Lanyards
                </h3>
                <div className="text-sm text-red-700 mb-4">
                  <p>{error}</p>
                </div>
                <div className="flex gap-3">
                  <Link
                    href="/events"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                  >
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Events
                  </Link>
                  <button
                    onClick={() => window.location.reload()}
                    className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                  >
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </EventPageWrapper>
    )
  }

  return (
    <>
      <Head>
        <style>{`
          @media print {
            @page { margin: 0.5in; }
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            .print\\:hidden { display: none !important; }
            button, .no-print { display: none !important; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
          }
        `}</style>
      </Head>
      <EventPageWrapper
        event={event}
        currentPage="lanyards"
        canEdit={canEdit}
        canDelete={canDelete}
        canManagePermissions={canManagePermissions}
        moduleConfig={moduleConfig}
        terminology={terminology}
      >
        {/* Export Information Form - Visible on screen and in print */}
      <div className="max-w-7xl mx-auto mb-6">
        <button
          type="button"
          onClick={() => setShowTrackingSheet((open) => !open)}
          className="mb-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 lg:hidden print:hidden"
        >
          {showTrackingSheet ? 'Hide tracking sheet' : 'Tracking sheet'}
        </button>
        <div className={`${showTrackingSheet ? 'block' : 'hidden'} bg-white shadow rounded-lg p-4 sm:p-6 lg:block print:block print:shadow-none print:border-0 print:p-8`}>
          <h2 className="text-xl font-bold text-center mb-8 print:text-3xl print:underline print:mb-12">Attendant Lanyard Tracking</h2>
          
          {/* Print layout matches image exactly */}
          <div className="space-y-3 print:space-y-4 print:ml-8">
            <div className="grid grid-cols-1 md:grid-cols-[200px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Date:</label>
              <div className="print:border-b print:border-black print:min-h-[28px] print:pl-2">
                {event?.startDate ? new Date(event.startDate).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  timeZone: 'UTC'
                }) : ''}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[200px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Circuit/Convention:</label>
              <input
                type="text"
                value={exportInfo.circuitConvention}
                onChange={(e) => setExportInfo({...exportInfo, circuitConvention: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
                placeholder="e.g., OH 19B"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[200px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Department Overseer Name:</label>
              <input
                type="text"
                value={exportInfo.departmentOverseerName}
                onChange={(e) => setExportInfo({...exportInfo, departmentOverseerName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
                placeholder="Enter name"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[200px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Phone:</label>
              <PhoneInput
                value={exportInfo.phone}
                onChange={(value) => setExportInfo({ ...exportInfo, phone: value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
                placeholder="(216) 469-8897"
              />
            </div>
          </div>

          <div className="mt-8 space-y-3 print:mt-12 print:space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-[300px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Number of Lanyards received by AH:</label>
              <input
                type="text"
                value={exportInfo.lanyardsReceivedBy}
                onChange={(e) => setExportInfo({...exportInfo, lanyardsReceivedBy: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[300px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Lanyards returned to AH:</label>
              <input
                type="text"
                value={exportInfo.lanyardsReturnedTo}
                onChange={(e) => setExportInfo({...exportInfo, lanyardsReturnedTo: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[300px,1fr] gap-2 items-center">
              <label className="font-semibold text-gray-700">Lanyards to recover and return:</label>
              <input
                type="text"
                value={exportInfo.lanyardsToRecover}
                onChange={(e) => setExportInfo({...exportInfo, lanyardsToRecover: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md print:border-0 print:border-b print:border-black print:p-0 print:pl-2"
              />
            </div>
          </div>

          <div className="mt-8 pt-4 border-t print:mt-12 print:pt-6 print:border-t-2 print:border-black">
            <p className="text-sm italic text-gray-600 print:text-base">
              Prior to your assembly, list trained attendants alphabetically for quick check-out/check-in.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Event Lanyards</h1>
              <p className="theoshift-page-intro mt-1 text-sm text-gray-600">
                Manage lanyards for {event?.name}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Link
                href={`/events/${eventId}`}
                className="theoshift-leave-event col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-center text-gray-700 hover:bg-gray-50 sm:col-span-1"
              >
                Back to Event
              </Link>
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-blue-600 px-3 py-2 text-center text-white hover:bg-blue-700"
              >
                Add lanyard
              </button>
              <button
                type="button"
                onClick={() => setShowBulkForm(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-green-600 px-3 py-2 text-center text-white hover:bg-green-700"
              >
                Bulk create
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-md bg-purple-600 px-3 py-2 text-center text-white hover:bg-purple-700 sm:col-span-1"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Create/Edit Form */}
        {showCreateForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingLanyard ? 'Edit Lanyard' : 'Add New Lanyard'}
            </h3>
            <form onSubmit={editingLanyard ? handleUpdateLanyard : handleCreateLanyard} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="badgeNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Badge Number *
                  </label>
                  <input
                    type="text"
                    id="badgeNumber"
                    value={formData.badgeNumber}
                    onChange={(e) => setFormData({ ...formData, badgeNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., L001, A-1, etc."
                    required
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors min-h-[44px] touch-manipulation order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors min-h-[44px] touch-manipulation order-1 sm:order-2"
                >
                  {editingLanyard ? 'Update Lanyard' : 'Create Lanyard'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bulk Create Form */}
        {showBulkForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bulk Create Lanyards</h3>
            <form onSubmit={handleBulkCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="prefix" className="block text-sm font-medium text-gray-700 mb-1">
                    Prefix (Optional)
                  </label>
                  <input
                    type="text"
                    id="prefix"
                    value={bulkData.prefix}
                    onChange={(e) => setBulkData({ ...bulkData, prefix: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., L, A-, etc."
                  />
                </div>
                <div>
                  <label htmlFor="startNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Start Number *
                  </label>
                  <input
                    type="number"
                    id="startNumber"
                    value={bulkData.startNumber}
                    onChange={(e) => setBulkData({ ...bulkData, startNumber: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="endNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    End Number *
                  </label>
                  <input
                    type="number"
                    id="endNumber"
                    value={bulkData.endNumber}
                    onChange={(e) => setBulkData({ ...bulkData, endNumber: parseInt(e.target.value) || 10 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-sm text-gray-600">
                  <strong>Preview:</strong> Will create {Math.max(0, bulkData.endNumber - bulkData.startNumber + 1)} lanyards: 
                  {bulkData.prefix}{bulkData.startNumber} to {bulkData.prefix}{bulkData.endNumber}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors min-h-[44px] touch-manipulation order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors min-h-[44px] touch-manipulation order-1 sm:order-2"
                  disabled={bulkData.endNumber < bulkData.startNumber}
                >
                  Create {Math.max(0, bulkData.endNumber - bulkData.startNumber + 1)} Lanyards
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Check Out Modal */}
        {showCheckOutModal && (
          <div className="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Check Out Lanyard</h3>
                
                <div className="mb-4">
                  <label htmlFor="attendantSearch" className="block text-sm font-medium text-gray-700 mb-1">
                    Select Volunteer
                  </label>
                  <div className="relative">
                  <input
                    type="text"
                    id="attendantSearch"
                    value={attendantSearch}
                    onChange={(e) => setAttendantSearch(e.target.value)}
                    onFocus={() => setShowAttendantDropdown(true)}
                    onBlur={() => {
                      // Delay closing to allow clicking on dropdown items
                      setTimeout(() => setShowAttendantDropdown(false), 150)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setShowAttendantDropdown(false)
                        e.currentTarget.blur()
                      }
                    }}
                    placeholder="Type to search volunteers or click to see all..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  
                  {showAttendantDropdown && (
                    <div className="absolute z-50 mt-1 w-full max-h-40 overflow-y-auto border border-gray-200 rounded-md bg-white shadow-lg">
                      <div className="sticky top-0 bg-gray-50 px-3 py-2 border-b border-gray-200 flex justify-between items-center">
                        <span className="text-sm text-gray-600">
                          {attendantSearch.trim() ? 'Search results' : 'All attendants'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAttendantDropdown(false)}
                          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
                          aria-label="Close dropdown"
                        >
                          ×
                        </button>
                      </div>
                      {(() => {
                        const filteredAttendants = attendants.filter(attendant => {
                          if (!attendantSearch.trim()) return true // Show all when no search
                          const fullName = `${attendant.users.firstName} ${attendant.users.lastName}`.toLowerCase()
                          const role = (attendant.role || attendant.users.role || '').toLowerCase()
                          const email = attendant.users.email.toLowerCase()
                          const search = attendantSearch.toLowerCase()
                          return fullName.includes(search) || role.includes(search) || email.includes(search)
                        })
                        
                        if (filteredAttendants.length === 0) {
                          return (
                            <div className="p-3 text-gray-500 text-center">
                              {attendantSearch.trim() ? 'No attendants found matching your search' : 'No attendants available'}
                            </div>
                          )
                        }
                        
                        return filteredAttendants.map(attendant => (
                          <div
                            key={attendant.id}
                            onClick={() => {
                              setSelectedAttendant(attendant)
                              setAttendantSearch(`${attendant.users.firstName} ${attendant.users.lastName}`)
                              setShowAttendantDropdown(false)
                            }}
                            className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                          >
                            <div className="font-medium text-gray-900">
                              {attendant.users.firstName} {attendant.users.lastName}
                            </div>
                            <div className="text-sm text-gray-600">
                              {attendant.role || attendant.users.role} • {attendant.users.email}
                              {attendant.users.phone && (
                                <span className="ml-2">📞 {attendant.users.phone}</span>
                              )}
                            </div>
                          </div>
                        ))
                      })()}
                    </div>
                  )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3">
                  <button
                    onClick={() => {
                      setShowCheckOutModal(false)
                      setShowAttendantDropdown(false)
                      setAttendantSearch('')
                      setSelectedAttendant(null)
                    }}
                    className="px-4 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors min-h-[44px] touch-manipulation order-2 sm:order-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmCheckOut}
                    disabled={!selectedAttendant}
                    className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-md transition-colors min-h-[44px] touch-manipulation order-1 sm:order-2"
                  >
                    Check Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Badge history */}
        <div id="badge-history" className="bg-white shadow rounded-lg mb-4">
          <div className="px-6 py-4">
            <h3 className="text-lg font-medium text-gray-900">Who had this badge?</h3>
            <p className="mt-1 text-sm text-gray-600">
              Check-in keeps the name. Enter a badge number to see everyone who has had it on this event.
            </p>
            <input
              type="text"
              inputMode="numeric"
              value={badgeLookup}
              onChange={(e) => setBadgeLookup(e.target.value)}
              placeholder="Badge number, such as 49"
              aria-label="Look up a badge number"
              className="mt-3 w-full max-w-xs px-3 py-2 min-h-[44px] border border-gray-300 rounded-md text-sm"
            />
            {badgeLookup.trim() ? (
              <BadgeHistory lanyards={lanyards} query={badgeLookup} />
            ) : null}
          </div>
        </div>

        {/* Lanyards List */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Lanyards ({lanyards.length})
            </h3>
          </div>
          
          {lanyards.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-gray-500">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No lanyards</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new lanyard.</p>
                <div className="mt-6">
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    + Add Lanyard
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
            <div className="divide-y divide-gray-200 lg:hidden">
              {lanyards.map((lanyard) => (
                <div key={lanyard.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900">{lanyard.badgeNumber}</div>
                      <div className="mt-1 text-sm text-gray-600">
                        {lanyard.isCheckedOut ? (lanyard.checkedOutTo || 'Checked out') : 'Available'}
                      </div>
                      {lanyard.notes ? <div className="text-xs text-gray-500">{lanyard.notes}</div> : null}
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(lanyard.status)}`}>
                      {lanyard.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBadgeLookup(lanyard.badgeNumber)
                        document.getElementById('badge-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700"
                    >
                      History
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditLanyard(lanyard)}
                      className="inline-flex min-h-[44px] items-center rounded-md border border-gray-300 px-3 py-2 text-sm text-blue-700"
                    >
                      Edit
                    </button>
                    {!lanyard.isCheckedOut ? (
                      <button
                        type="button"
                        onClick={() => handleCheckOut(lanyard.id)}
                        className="inline-flex min-h-[44px] items-center rounded-md bg-green-600 px-3 py-2 text-sm text-white"
                      >
                        Out
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCheckIn(lanyard.id)}
                        className="inline-flex min-h-[44px] items-center rounded-md bg-orange-600 px-3 py-2 text-sm text-white"
                      >
                        In
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteLanyard(lanyard.id)}
                      className="inline-flex min-h-[44px] items-center rounded-md border border-red-200 px-3 py-2 text-sm text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Badge Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Checked Out
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {lanyards.map((lanyard) => (
                    <tr key={lanyard.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {lanyard.badgeNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(lanyard.status)}`}>
                          {lanyard.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lanyard.isCheckedOut ? (
                          <div>
                            <div className="font-medium text-gray-900">
                              {lanyard.checkedOutTo || 'Unknown'}
                            </div>
                            <div className="text-gray-500 text-xs">
                              {lanyard.checkedOutAt ? new Date(lanyard.checkedOutAt).toLocaleDateString() : ''}
                            </div>
                            {lanyard.notes && (
                              <div className="text-blue-600 text-xs">
                                📞 {lanyard.notes}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <span className="text-gray-400">Available</span>
                            {lanyard.checkouts?.[0] ? (
                              <div className="text-xs text-gray-600 mt-1">
                                Last: {lanyard.checkouts[0].checkedOutTo}
                              </div>
                            ) : null}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lanyard.notes || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setBadgeLookup(lanyard.badgeNumber)
                              document.getElementById('badge-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            }}
                            className="text-gray-700 hover:text-gray-900"
                          >
                            History
                          </button>
                          <button 
                            onClick={() => handleEditLanyard(lanyard)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Edit
                          </button>
                          {!lanyard.isCheckedOut ? (
                            <button 
                              onClick={() => handleCheckOut(lanyard.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Check Out
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleCheckIn(lanyard.id)}
                              className="text-orange-600 hover:text-orange-900"
                            >
                              Check In
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteLanyard(lanyard.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      </div>
    </EventPageWrapper>
    </>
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

  // CRITICAL: Block attendants from accessing admin pages
  if (session.user?.role === 'VOLUNTEER') {
    return {
      redirect: {
        destination: '/volunteer/dashboard',
        permanent: false,
      },
    }
  }

  // Only ADMIN, OVERSEER, ASSISTANT_OVERSEER, KEYMAN can access
  if (!['ADMIN', 'OVERSEER', 'ASSISTANT_OVERSEER', 'KEYMAN', 'SUPPORT'].includes(session.user?.role || '')) {
    return {
      redirect: {
        destination: '/auth/signin',
        permanent: false,
      },
    }
  }

  // Check event-specific permissions
  const { id } = context.params!
  const { canManageEvent, canDeleteEvent, canManagePermissions } = await import('../../../src/lib/eventAccess')
  const userId = session.user?.id || ''
  const canEdit = await canManageEvent(userId, id as string)
  const canDelete = await canDeleteEvent(userId, id as string)
  const canManagePerms = await canManagePermissions(userId, id as string)

  // APEX GUARDIAN: Full SSR data fetching for lanyards tab
  
  try {
    const { prisma } = await import('../../../src/lib/prisma')

    // Fetch event settings for moduleConfig
    const eventSettings = await prisma.events.findUnique({
      where: { id: id as string },
      select: { settings: true }
    })
    
    // Fetch event with lanyards and attendants data
    const eventData = await prisma.events.findUnique({
      where: { id: id as string },
      include: {
        lanyard_settings: {
          include: {
            lanyards: {
              orderBy: [
                { badgeNumber: 'asc' }
              ],
              include: {
                checkouts: {
                  orderBy: { checkedOutAt: 'desc' }
                }
              }
            }
          }
        },
        event_volunteers: {
          include: {
            volunteer: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                isActive: true
              }
            }
          }
        }
      }
    }) as any
    
    if (!eventData) {
      return { notFound: true }
    }


    // Transform event data
    const event = {
      id: eventData.id,
      name: eventData.name,
      eventType: eventData.eventType,
      startDate: eventData.startDate?.toISOString() || null,
      endDate: eventData.endDate?.toISOString() || null,
      status: eventData.status
    }
    

    // Transform lanyards data
    
    const lanyardsRaw = eventData.lanyard_settings?.lanyards
      ?.filter((lanyard, index) => {
        if (!lanyard) {
          return false
        }
        if (!lanyard.id) {
          return false
        }
        return true
      })
      ?.map(lanyard => ({
        id: lanyard.id,
        badgeNumber: lanyard.badgeNumber,
        status: lanyard.isCheckedOut ? 'CHECKED_OUT' : 'AVAILABLE',
        notes: lanyard.notes,
        isCheckedOut: lanyard.isCheckedOut,
        checkedOutTo: lanyard.checkedOutTo,
        checkedOutAt: lanyard.checkedOutAt?.toISOString() || null,
        checkedInAt: lanyard.checkedInAt?.toISOString() || null,
        createdAt: lanyard.createdAt?.toISOString() || null,
        updatedAt: lanyard.updatedAt?.toISOString() || null,
        checkouts: (lanyard.checkouts || []).map((checkout) => ({
          id: checkout.id,
          checkedOutTo: checkout.checkedOutTo,
          phone: checkout.phone,
          checkedOutAt: checkout.checkedOutAt?.toISOString() || null,
          checkedInAt: checkout.checkedInAt?.toISOString() || null,
        }))
      })) || []

    // Sort lanyards numerically by badge number
    const lanyards = lanyardsRaw.sort((a, b) => {
      const aNum = parseInt(a.badgeNumber.replace(/\D/g, '')) || 0
      const bNum = parseInt(b.badgeNumber.replace(/\D/g, '')) || 0
      return aNum - bNum
    })

    // Transform attendants data from event_attendant_associations
    const attendants = eventData.event_volunteers
      ?.filter(association => association?.volunteer?.isActive && association.volunteer.id)
      ?.map(association => {
        const att = association.volunteer!
        return {
          id: association.id,
          users: {
            id: att.id,
            firstName: att.firstName,
            lastName: att.lastName,
            email: att.email,
            role: association.role || 'VOLUNTEER',
            phone: att.phone
          },
          role: association.role || 'VOLUNTEER'
        }
      }) || []

    return {
      props: {
        eventId: id as string,
        event,
        lanyards: lanyards,
        attendants: attendants,
        lanyardSettings: eventData.lanyard_settings || null,
        stats: {
          total: lanyards.length,
          available: lanyards.filter(l => !l.isCheckedOut).length,
          checkedOut: lanyards.filter(l => l.isCheckedOut).length
        },
        canEdit,
        canDelete,
        canManagePermissions: canManagePerms,
        moduleConfig: (eventSettings?.settings as any)?.modules
          ? {
              countTimes: (eventSettings!.settings as any).modules.countTimes ?? true,
              lanyards: (eventSettings!.settings as any).modules.lanyards ?? true,
              ivsModule: (eventSettings!.settings as any).modules.ivsModule ?? false,
              positions: (eventSettings!.settings as any).modules.positions ?? true,
              documents: (eventSettings!.settings as any).modules.documents ?? true,
              announcements: (eventSettings!.settings as any).modules.announcements ?? true,
            }
          : null,
        terminology: (eventSettings?.settings as any)?.terminology || null
      }
    }
  } catch (error) {
    const fs = require('fs')
    const errorMsg = error instanceof Error ? error.message : 'Unknown'
    const errorStack = error instanceof Error ? error.stack : 'No stack'
    fs.appendFileSync('/tmp/lanyards-debug.log', `\n🔍 LANYARDS ERROR: ${errorMsg}\nStack: ${errorStack}\n`)
    return { notFound: true }
  }
}
