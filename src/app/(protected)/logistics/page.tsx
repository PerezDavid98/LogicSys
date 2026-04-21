import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import LogisticsClient from './logistics-client'

export default async function LogisticsPage() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role ?? ''

  const [shipments, vehicles, drivers] = await Promise.all([
    prisma.shipment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        vehicle: true,
        driver: true,
        items: true,
      },
    }),
    prisma.vehicle.findMany({ orderBy: { plate: 'asc' } }),
    prisma.driver.findMany({ where: { status: { not: 'INACTIVE' } }, orderBy: { name: 'asc' } }),
  ])

  const canEdit = ['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(role)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Logística" subtitle={`${shipments.length} envíos registrados`} />
      <LogisticsClient shipments={shipments} vehicles={vehicles} drivers={drivers} canEdit={canEdit} role={role} />
    </div>
  )
}
