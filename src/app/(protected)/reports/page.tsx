import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import ReportsClient from './reports-client'

export default async function ReportsPage() {
  const [
    shipmentsByStatus,
    vehiclesByStatus,
    inventoryByCategory,
    totalInventoryValue,
    monthlyShipments,
  ] = await Promise.all([
    prisma.shipment.groupBy({ by: ['status'], _count: { status: true } }),
    prisma.vehicle.groupBy({ by: ['status'], _count: { status: true } }),
    prisma.inventoryItem.groupBy({ by: ['category'], _count: { category: true }, _sum: { quantity: true } }),
    prisma.inventoryItem.aggregate({ _sum: { cost: true }, where: { status: 'ACTIVE' } }),
    prisma.shipment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
      select: { createdAt: true, status: true },
    }),
  ])

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Reportes" subtitle="Resumen ejecutivo del sistema" />
      <ReportsClient
        shipmentsByStatus={shipmentsByStatus}
        vehiclesByStatus={vehiclesByStatus}
        inventoryByCategory={inventoryByCategory}
        totalInventoryValue={totalInventoryValue._sum.cost ?? 0}
        monthlyShipments={monthlyShipments}
      />
    </div>
  )
}
