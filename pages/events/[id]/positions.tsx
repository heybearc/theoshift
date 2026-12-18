import type { GetServerSideProps } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../api/auth/[...nextauth]'

/** Classic Positions is retired. This address opens the day board. */
export default function PositionsRedirect() {
  return null
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions)
  if (!session) {
    return { redirect: { destination: '/auth/signin', permanent: false } }
  }
  if (session.user?.role === 'VOLUNTEER') {
    return { redirect: { destination: '/volunteer/dashboard', permanent: false } }
  }
  const eventId = context.params?.id
  return {
    redirect: {
      destination: `/events/${eventId}/positions-next`,
      permanent: false,
    },
  }
}
