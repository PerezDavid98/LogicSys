import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import FleetClient from './fleet-client'

export default async function FleetPage() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role ?? ''

  const [vehicles, drivers] = await Promise.all([
    prisma.vehicle.findMany({
      orderBy: { plate: 'asc' },
      include: { driver: true },
    }),
    prisma.driver.findMany({ orderBy: { name: 'asc' } }),
  ])

  const canEdit = ['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(role)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Flota" subtitle={`${vehicles.length} vehículos registrados`} />
      <FleetClient vehicles={vehicles} drivers={drivers} canEdit={canEdit} role={role} />
    </div>
  )
}
