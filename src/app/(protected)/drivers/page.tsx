import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import DriversClient from './drivers-client'

export default async function DriversPage() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role ?? ''

  const drivers = await prisma.driver.findMany({
    orderBy: { name: 'asc' },
    include: { vehicles: true },
  })

  const canEdit = ['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(role)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Conductores" subtitle={`${drivers.length} conductores registrados`} />
      <DriversClient drivers={drivers} canEdit={canEdit} role={role} />
    </div>
  )
}
