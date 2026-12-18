import Head from 'next/head'
import type { GetServerSideProps } from 'next'
import EventPageWrapper from '../../../components/EventPageWrapper'
import PositionsDayBoard from '../../../components/positions-next/PositionsDayBoard'
import {
  loadPositionsPageProps,
  type PositionsPageProps,
} from '../../../lib/loadPositionsPageProps'
import {
  enumerateEventDateKeys,
  isMultiDayEvent,
} from '../../../lib/eventDates'

/**
 * Positions layout (day board). `/positions` redirects here.
 */
export default function PositionsNextPage({
  eventId,
  event,
  positions,
  attendants,
  stats,
  canManageContent,
  canEdit,
  canDelete,
  canManagePermissions,
  moduleConfig,
  terminology,
}: PositionsPageProps) {
  const eventDateKeys = enumerateEventDateKeys(event.startDate, event.endDate)
  const multiDay = isMultiDayEvent(event.startDate, event.endDate)

  return (
    <EventPageWrapper
      event={{
        id: event.id,
        name: event.name,
        status: event.status,
        eventType: event.eventType,
        startDate: event.startDate || undefined,
      }}
      currentPage="positions"
      canEdit={canEdit}
      canDelete={canDelete}
      canManagePermissions={canManagePermissions}
      moduleConfig={moduleConfig}
      terminology={terminology}
    >
      <Head>
        <title>
            {event?.name ? `${event.name} - Positions` : 'Positions'} | TheoShift
        </title>
      </Head>

      <div className="min-h-screen bg-gray-50 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 sm:py-6 lg:px-8">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Stations by day</h1>
              <p className="text-sm text-gray-600">
                {stats.active} active positions · {stats.assigned} with assignments
                {multiDay ? ' · multi-day event' : ''}
              </p>
            </div>
          </div>

          <PositionsDayBoard
            eventId={eventId}
            eventName={event.name}
            eventStart={event.startDate}
            eventEnd={event.endDate}
            positions={positions}
            attendants={attendants}
            canManageContent={canManageContent}
            eventDateKeys={eventDateKeys}
          />
        </div>
      </div>
    </EventPageWrapper>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) =>
  loadPositionsPageProps(context)
