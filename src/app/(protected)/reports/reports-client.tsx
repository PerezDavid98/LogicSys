'use client'

import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Legend,
} from 'recharts'
import { SHIPMENT_STATUS, VEHICLE_STATUS, formatCurrency } from '@/lib/utils'
import { TrendingUp, Package, Truck, Car } from 'lucide-react'

const COLORS = ['#5E6AD2', '#4CA154', '#F0A732', '#E55353', '#F0732A', '#8B5CF6']

export default function ReportsClient({
  shipmentsByStatus,
  vehiclesByStatus,
  inventoryByCategory,
  totalInventoryValue,
  monthlyShipments,
}: any) {
  const shipmentChartData = shipmentsByStatus.map((s: any) => ({
    name: SHIPMENT_STATUS[s.status]?.label ?? s.status,
    value: s._count.status,
  }))

  const vehicleChartData = vehiclesByStatus.map((v: any) => ({
    name: VEHICLE_STATUS[v.status]?.label ?? v.status,
    value: v._count.status,
  }))

  const inventoryCatData = inventoryByCategory.map((i: any) => ({
    name: i.category,
    cantidad: i._sum.quantity ?? 0,
    items: i._count.category,
  }))

  const totalShipments = shipmentsByStatus.reduce((sum: number, s: any) => sum + s._count.status, 0)
  const deliveredShipments = shipmentsByStatus.find((s: any) => s.status === 'DELIVERED')?._count?.status ?? 0
  const deliveryRate = totalShipments > 0 ? Math.round((deliveredShipments / totalShipments) * 100) : 0

  const totalVehicles = vehiclesByStatus.reduce((sum: number, v: any) => sum + v._count.status, 0)
  const availableVehicles = vehiclesByStatus.find((v: any) => v.status === 'AVAILABLE')?._count?.status ?? 0

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-start gap-2 mb-2">
            <Truck className="w-4 h-4 text-accent mt-0.5" />
            <p className="text-xs text-text-secondary">Total Envíos</p>
          </div>
          <p className="text-3xl font-semibold text-text-primary">{totalShipments}</p>
          <p className="text-xs text-text-tertiary mt-1">{deliveredShipments} entregados</p>
        </div>

        <div className="card p-4">
          <div className="flex items-start gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-success mt-0.5" />
            <p className="text-xs text-text-secondary">Tasa de Entrega</p>
          </div>
          <p className="text-3xl font-semibold text-text-primary">{deliveryRate}%</p>
          <p className="text-xs text-text-tertiary mt-1">de los envíos completados</p>
        </div>

        <div className="card p-4">
          <div className="flex items-start gap-2 mb-2">
            <Car className="w-4 h-4 text-warning mt-0.5" />
            <p className="text-xs text-text-secondary">Flota Disponible</p>
          </div>
          <p className="text-3xl font-semibold text-text-primary">{availableVehicles}/{totalVehicles}</p>
          <p className="text-xs text-text-tertiary mt-1">vehículos operativos</p>
        </div>

        <div className="card p-4">
          <div className="flex items-start gap-2 mb-2">
            <Package className="w-4 h-4 text-purple-400 mt-0.5" />
            <p className="text-xs text-text-secondary">Valor Inventario</p>
          </div>
          <p className="text-2xl font-semibold text-text-primary">{formatCurrency(totalInventoryValue)}</p>
          <p className="text-xs text-text-tertiary mt-1">valor total en stock</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Shipments by status */}
        <div className="card p-4">
          <h3 className="text-sm font-medium text-text-primary mb-4">Envíos por Estado</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={shipmentChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {shipmentChartData.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1C1C1E', border: '1px solid #2A2A2E', borderRadius: 6 }}
                  labelStyle={{ color: '#E8E8EA' }}
                  itemStyle={{ color: '#8A8A8F' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {shipmentChartData.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-text-secondary">{item.name}</span>
                  </div>
                  <span className="text-xs font-medium text-text-primary">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vehicles by status */}
        <div className="card p-4">
          <h3 className="text-sm font-medium text-text-primary mb-4">Vehículos por Estado</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={vehicleChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {vehicleChartData.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1C1C1E', border: '1px solid #2A2A2E', borderRadius: 6 }}
                  labelStyle={{ color: '#E8E8EA' }}
                  itemStyle={{ color: '#8A8A8F' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {vehicleChartData.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-text-secondary">{item.name}</span>
                  </div>
                  <span className="text-xs font-medium text-text-primary">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inventory by category */}
      <div className="card p-4">
        <h3 className="text-sm font-medium text-text-primary mb-4">Inventario por Categoría</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={inventoryCatData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2E" />
            <XAxis dataKey="name" tick={{ fill: '#8A8A8F', fontSize: 11 }} />
            <YAxis tick={{ fill: '#8A8A8F', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#1C1C1E', border: '1px solid #2A2A2E', borderRadius: 6 }}
              labelStyle={{ color: '#E8E8EA' }}
              itemStyle={{ color: '#8A8A8F' }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#8A8A8F' }} />
            <Bar dataKey="cantidad" name="Cantidad" fill="#5E6AD2" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </main>
  )
}
