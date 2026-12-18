import type { GetServerSideProps } from 'next'

/** Retired Positions page. Open the day board. */
export default function PositionsOldRedirect() {
  return null
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const eventId = context.params?.id
  return {
    redirect: {
      destination: `/events/${eventId}/positions-next`,
      permanent: false,
    },
  }
}
