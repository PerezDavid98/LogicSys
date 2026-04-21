import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import { Package, Truck, Car, UserCircle, AlertTriangle, TrendingUp } from 'lucide-react'
import { formatDate, SHIPMENT_STATUS, VEHICLE_STATUS } from '@/lib/utils'
import Link from 'next/link'

async function getDashboardData() {
  const [
    totalInventory,
    lowStockCount,
    activeShipments,
    pendingShipments,
    availableVehicles,
    totalVehicles,
    availableDrivers,
    recentShipments,
    shipmentsByStatus,
  ] = await Promise.all([
    prisma.inventoryItem.count({ where: { status: 'ACTIVE' } }),
    prisma.inventoryItem.count({ where: { quantity: { lte: prisma.inventoryItem.fields.minStock } } }),
    prisma.shipment.count({ where: { status: { in: ['IN_TRANSIT', 'ASSIGNED'] } } }),
    prisma.shipment.count({ where: { status: 'PENDING' } }),
    prisma.vehicle.count({ where: { status: 'AVAILABLE' } }),
    prisma.vehicle.count(),
    prisma.driver.count({ where: { status: 'AVAILABLE' } }),
    prisma.shipment.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: { vehicle: true, driver: true },
    }),
    prisma.shipment.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
  ])

  return {
    totalInventory,
    lowStockCount: await prisma.inventoryItem.count({
      where: { status: 'ACTIVE' },
    }).then(async () => {
      const items = await prisma.inventoryItem.findMany({ where: { status: 'ACTIVE' } })
      return items.filter(i => i.quantity <= i.minStock).length
    }),
    activeShipments,
    pendingShipments,
    availableVehicles,
    totalVehicles,
    availableDrivers,
    recentShipments,
    shipmentsByStatus,
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const data = await getDashboardData()

  const stats = [
    {
      label: 'Envíos Activos',
      value: data.activeShipments,
      sub: `${data.pendingShipments} pendientes`,
      icon: Truck,
      color: 'text-accent',
      bg: 'bg-accent/10',
      href: '/logistics',
    },
    {
      label: 'Ítems Inventario',
      value: data.totalInventory,
      sub: data.lowStockCount > 0 ? `${data.lowStockCount} bajo mínimo` : 'Stock OK',
      icon: Package,
      color: data.lowStockCount > 0 ? 'text-warning' : 'text-success',
      bg: data.lowStockCount > 0 ? 'bg-warning/10' : 'bg-success/10',
      href: '/inventory',
    },
    {
      label: 'Vehículos',
      value: `${data.availableVehicles}/${data.totalVehicles}`,
      sub: 'disponibles',
      icon: Car,
      color: 'text-success',
      bg: 'bg-success/10',
      href: '/fleet',
    },
    {
      label: 'Conductores',
      value: data.availableDrivers,
      sub: 'disponibles',
      icon: UserCircle,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      href: '/drivers',
    },
  ]

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header
        title="Dashboard"
        subtitle={`Bienvenido, ${session?.user?.name}`}
      />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(stat => (
            <Link key={stat.label} href={stat.href} className="card p-4 hover:border-accent/40 transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <TrendingUp className="w-3 h-3 text-text-tertiary group-hover:text-text-secondary transition-colors" />
              </div>
              <p className="text-2xl font-semibold text-text-primary">{stat.value}</p>
              <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
              <p className="text-xs text-text-tertiary">{stat.sub}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent shipments */}
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h2 className="text-sm font-medium text-text-primary">Envíos Recientes</h2>
              <Link href="/logistics" className="text-xs text-accent hover:text-accent-hover">
                Ver todos →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-surface-2/50">
                    <th className="table-header">Tracking</th>
                    <th className="table-header">Destino</th>
                    <th className="table-header">Estado</th>
                    <th className="table-header">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentShipments.map(s => {
                    const st = SHIPMENT_STATUS[s.status]
                    return (
                      <tr key={s.id} className="hover:bg-surface-2/30 transition-colors">
                        <td className="table-cell">
                          <Link href={`/logistics/${s.id}`} className="text-accent hover:text-accent-hover font-mono text-xs">
                            {s.trackingNo}
                          </Link>
                        </td>
                        <td className="table-cell text-text-secondary">{s.destination}</td>
                        <td className="table-cell">
                          <span className={`badge ${st?.color ?? ''}`}>{st?.label ?? s.status}</span>
                        </td>
                        <td className="table-cell text-text-tertiary">{formatDate(s.createdAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Status summary */}
          <div className="card">
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-sm font-medium text-text-primary">Estado de Envíos</h2>
            </div>
            <div className="p-4 space-y-3">
              {data.shipmentsByStatus.map(item => {
                const st = SHIPMENT_STATUS[item.status]
                return (
                  <div key={item.status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`badge ${st?.color ?? ''}`}>{st?.label ?? item.status}</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">{item._count.status}</span>
                  </div>
                )
              })}
            </div>

            {data.lowStockCount > 0 && (
              <div className="mx-4 mb-4 p-3 bg-warning/10 border border-warning/20 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-warning">{data.lowStockCount} items bajo mínimo</p>
                  <Link href="/inventory" className="text-xs text-warning/80 hover:text-warning underline">
                    Ver inventario
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
