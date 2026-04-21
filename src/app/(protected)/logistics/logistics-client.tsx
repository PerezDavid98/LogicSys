'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Truck, Edit2, Eye, Filter } from 'lucide-react'
import { formatDate, formatDateTime, formatWeight, SHIPMENT_STATUS } from '@/lib/utils'

type Shipment = any
type Vehicle = any
type Driver = any

interface Props {
  shipments: Shipment[]
  vehicles: Vehicle[]
  drivers: Driver[]
  canEdit: boolean
  role: string
}

const STATUS_FILTERS = ['Todos', 'PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', 'DELAYED']

export default function LogisticsClient({ shipments, vehicles, drivers, canEdit, role }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [showForm, setShowForm] = useState(false)
  const [viewing, setViewing] = useState<Shipment | null>(null)
  const [editing, setEditing] = useState<Shipment | null>(null)
  const [loading, setLoading] = useState(false)

  const filtered = shipments.filter(s => {
    const matchSearch = s.trackingNo.toLowerCase().includes(search.toLowerCase()) ||
      s.origin.toLowerCase().includes(search.toLowerCase()) ||
      s.destination.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'Todos' || s.status === statusFilter
    return matchSearch && matchStatus
  })

  async function handleSave(data: any) {
    setLoading(true)
    if (editing) {
      await fetch(`/api/shipments/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    }
    setShowForm(false)
    setEditing(null)
    setLoading(false)
    router.refresh()
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch(`/api/shipments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    router.refresh()
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Buscar tracking, origen, destino..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-tertiary" />
          <select
            className="input w-auto"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map(s => (
              <option key={s} value={s}>
                {s === 'Todos' ? 'Todos los estados' : SHIPMENT_STATUS[s]?.label ?? s}
              </option>
            ))}
          </select>
        </div>

        {canEdit && (
          <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true) }}>
            <Plus className="w-4 h-4" />
            Nuevo envío
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface-2/50">
              <th className="table-header">Tracking</th>
              <th className="table-header">Origen</th>
              <th className="table-header">Destino</th>
              <th className="table-header">Estado</th>
              <th className="table-header">Vehículo</th>
              <th className="table-header">Conductor</th>
              <th className="table-header">Peso</th>
              <th className="table-header">Fecha</th>
              <th className="table-header"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-text-tertiary">
                  <Truck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No se encontraron envíos</p>
                </td>
              </tr>
            ) : filtered.map(s => {
              const st = SHIPMENT_STATUS[s.status]
              return (
                <tr key={s.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="table-cell">
                    <span className="font-mono text-xs text-accent">{s.trackingNo}</span>
                  </td>
                  <td className="table-cell text-text-secondary text-xs">{s.origin}</td>
                  <td className="table-cell text-text-primary text-xs font-medium">{s.destination}</td>
                  <td className="table-cell">
                    {canEdit ? (
                      <select
                        className="bg-transparent text-xs border-none outline-none cursor-pointer"
                        value={s.status}
                        onChange={e => handleStatusChange(s.id, e.target.value)}
                      >
                        {Object.entries(SHIPMENT_STATUS).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`badge ${st?.color ?? ''}`}>{st?.label ?? s.status}</span>
                    )}
                  </td>
                  <td className="table-cell text-text-secondary text-xs">
                    {s.vehicle ? `${s.vehicle.plate}` : <span className="text-text-tertiary">Sin asignar</span>}
                  </td>
                  <td className="table-cell text-text-secondary text-xs">
                    {s.driver ? s.driver.name : <span className="text-text-tertiary">Sin asignar</span>}
                  </td>
                  <td className="table-cell text-text-secondary text-xs">{formatWeight(s.weight)}</td>
                  <td className="table-cell text-text-tertiary text-xs">{formatDate(s.createdAt)}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button className="btn-ghost p-1.5" onClick={() => setViewing(s)}>
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {canEdit && (
                        <button className="btn-ghost p-1.5" onClick={() => { setEditing(s); setShowForm(true) }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Detail view */}
      {viewing && (
        <ShipmentDetail shipment={viewing} onClose={() => setViewing(null)} />
      )}

      {/* Form modal */}
      {showForm && (
        <ShipmentForm
          shipment={editing}
          vehicles={vehicles}
          drivers={drivers}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null) }}
          loading={loading}
        />
      )}
    </main>
  )
}

function ShipmentDetail({ shipment, onClose }: { shipment: any; onClose: () => void }) {
  const st = SHIPMENT_STATUS[shipment.status]
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <p className="text-xs text-text-tertiary font-mono">{shipment.trackingNo}</p>
            <h3 className="text-sm font-semibold text-text-primary mt-0.5">Detalle de Envío</h3>
          </div>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className={`badge ${st?.color ?? ''} text-sm px-3 py-1`}>{st?.label}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-text-tertiary text-xs mb-1">Origen</p>
              <p className="text-text-primary">{shipment.origin}</p>
            </div>
            <div>
              <p className="text-text-tertiary text-xs mb-1">Destino</p>
              <p className="text-text-primary font-medium">{shipment.destination}</p>
            </div>
            <div>
              <p className="text-text-tertiary text-xs mb-1">Vehículo</p>
              <p className="text-text-primary">{shipment.vehicle ? `${shipment.vehicle.plate} - ${shipment.vehicle.make} ${shipment.vehicle.model}` : 'Sin asignar'}</p>
            </div>
            <div>
              <p className="text-text-tertiary text-xs mb-1">Conductor</p>
              <p className="text-text-primary">{shipment.driver?.name ?? 'Sin asignar'}</p>
            </div>
            <div>
              <p className="text-text-tertiary text-xs mb-1">Peso total</p>
              <p className="text-text-primary">{formatWeight(shipment.weight)}</p>
            </div>
            <div>
              <p className="text-text-tertiary text-xs mb-1">Programado</p>
              <p className="text-text-primary">{formatDateTime(shipment.scheduledAt)}</p>
            </div>
          </div>

          {shipment.items?.length > 0 && (
            <div>
              <p className="text-xs text-text-secondary font-medium mb-2">Contenido del envío</p>
              <div className="space-y-1.5">
                {shipment.items.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between bg-surface-2 rounded px-3 py-2 text-sm">
                    <span className="text-text-primary">{item.description}</span>
                    <span className="text-text-secondary">×{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {shipment.notes && (
            <div>
              <p className="text-xs text-text-secondary mb-1">Notas</p>
              <p className="text-sm text-text-primary bg-surface-2 rounded p-3">{shipment.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ShipmentForm({
  shipment, vehicles, drivers, onSave, onClose, loading
}: any) {
  const [form, setForm] = useState({
    origin: shipment?.origin ?? '',
    destination: shipment?.destination ?? '',
    status: shipment?.status ?? 'PENDING',
    weight: shipment?.weight ?? '',
    vehicleId: shipment?.vehicleId ?? '',
    driverId: shipment?.driverId ?? '',
    scheduledAt: shipment?.scheduledAt ? new Date(shipment.scheduledAt).toISOString().slice(0, 16) : '',
    notes: shipment?.notes ?? '',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">
            {shipment ? 'Editar envío' : 'Nuevo envío'}
          </h3>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Origen *</label>
              <input className="input" value={form.origin} onChange={e => set('origin', e.target.value)} placeholder="Ciudad, País" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Destino *</label>
              <input className="input" value={form.destination} onChange={e => set('destination', e.target.value)} placeholder="Ciudad, País" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {Object.entries(SHIPMENT_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Peso (kg)</label>
              <input type="number" className="input" value={form.weight} onChange={e => set('weight', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Vehículo</label>
              <select className="input" value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
                <option value="">Sin asignar</option>
                {vehicles.map((v: any) => (
                  <option key={v.id} value={v.id}>{v.plate} — {v.make} {v.model}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Conductor</label>
              <select className="input" value={form.driverId} onChange={e => set('driverId', e.target.value)}>
                <option value="">Sin asignar</option>
                {drivers.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Fecha programada</label>
            <input type="datetime-local" className="input" value={form.scheduledAt} onChange={e => set('scheduledAt', e.target.value)} />
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Notas</label>
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button
            className="btn-primary"
            onClick={() => onSave(form)}
            disabled={loading || !form.origin || !form.destination}
          >
            {loading ? 'Guardando...' : shipment ? 'Guardar cambios' : 'Crear envío'}
          </button>
        </div>
      </div>
    </div>
  )
}
