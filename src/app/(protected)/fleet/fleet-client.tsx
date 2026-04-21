'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Car, Edit2, Trash2 } from 'lucide-react'
import { VEHICLE_STATUS, VEHICLE_TYPES, formatDate } from '@/lib/utils'

type Vehicle = any
type Driver = any

interface Props {
  vehicles: Vehicle[]
  drivers: Driver[]
  canEdit: boolean
  role: string
}

export default function FleetClient({ vehicles, drivers, canEdit, role }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [loading, setLoading] = useState(false)

  const filtered = vehicles.filter(v => {
    const matchSearch = v.plate.toLowerCase().includes(search.toLowerCase()) ||
      v.make.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'Todos' || v.status === statusFilter
    return matchSearch && matchStatus
  })

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este vehículo?')) return
    await fetch(`/api/vehicles/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  async function handleSave(data: any) {
    setLoading(true)
    if (editing) {
      await fetch(`/api/vehicles/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/vehicles', {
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

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(VEHICLE_STATUS).map(([key, val]) => {
          const count = vehicles.filter(v => v.status === key).length
          return (
            <div key={key} className={`card p-3 cursor-pointer ${statusFilter === key ? 'border-accent/40' : ''}`}
              onClick={() => setStatusFilter(statusFilter === key ? 'Todos' : key)}>
              <p className="text-xl font-semibold text-text-primary">{count}</p>
              <span className={`badge ${val.color} mt-1`}>{val.label}</span>
            </div>
          )
        })}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Buscar placa, marca, modelo..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {canEdit && (
          <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true) }}>
            <Plus className="w-4 h-4" />
            Agregar vehículo
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface-2/50">
              <th className="table-header">Placa</th>
              <th className="table-header">Marca / Modelo</th>
              <th className="table-header">Tipo</th>
              <th className="table-header">Año</th>
              <th className="table-header">Estado</th>
              <th className="table-header">Conductor</th>
              <th className="table-header text-right">Kilometraje</th>
              <th className="table-header">Capacidad</th>
              <th className="table-header">Próx. Servicio</th>
              {canEdit && <th className="table-header"></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-text-tertiary">
                  <Car className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No se encontraron vehículos</p>
                </td>
              </tr>
            ) : filtered.map(v => {
              const st = VEHICLE_STATUS[v.status]
              return (
                <tr key={v.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="table-cell font-mono font-medium text-text-primary">{v.plate}</td>
                  <td className="table-cell">
                    <p className="text-text-primary font-medium">{v.make} {v.model}</p>
                    <p className="text-xs text-text-tertiary">{v.fuelType}</p>
                  </td>
                  <td className="table-cell text-text-secondary">{VEHICLE_TYPES[v.type] ?? v.type}</td>
                  <td className="table-cell text-text-secondary">{v.year}</td>
                  <td className="table-cell">
                    <span className={`badge ${st?.color ?? ''}`}>{st?.label ?? v.status}</span>
                  </td>
                  <td className="table-cell text-text-secondary text-xs">
                    {v.driver ? v.driver.name : <span className="text-text-tertiary">Sin conductor</span>}
                  </td>
                  <td className="table-cell text-right text-text-secondary">
                    {v.mileage.toLocaleString()} km
                  </td>
                  <td className="table-cell text-text-secondary">
                    {v.capacity ? `${v.capacity.toLocaleString()} kg` : '-'}
                  </td>
                  <td className="table-cell text-text-tertiary text-xs">{formatDate(v.nextService)}</td>
                  {canEdit && (
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost p-1.5" onClick={() => { setEditing(v); setShowForm(true) }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {role === 'ADMIN' && (
                          <button className="btn-ghost p-1.5 hover:text-error" onClick={() => handleDelete(v.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <VehicleForm
          vehicle={editing}
          drivers={drivers}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null) }}
          loading={loading}
        />
      )}
    </main>
  )
}

function VehicleForm({ vehicle, drivers, onSave, onClose, loading }: any) {
  const [form, setForm] = useState({
    plate: vehicle?.plate ?? '',
    make: vehicle?.make ?? '',
    model: vehicle?.model ?? '',
    year: vehicle?.year ?? new Date().getFullYear(),
    type: vehicle?.type ?? 'TRUCK',
    status: vehicle?.status ?? 'AVAILABLE',
    mileage: vehicle?.mileage ?? 0,
    fuelType: vehicle?.fuelType ?? 'Diesel',
    capacity: vehicle?.capacity ?? '',
    driverId: vehicle?.driverId ?? '',
    nextService: vehicle?.nextService ? new Date(vehicle.nextService).toISOString().slice(0, 10) : '',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">
            {vehicle ? 'Editar vehículo' : 'Nuevo vehículo'}
          </h3>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Placa *</label>
              <input className="input font-mono" value={form.plate} onChange={e => set('plate', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Tipo</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                {Object.entries(VEHICLE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Marca *</label>
              <input className="input" value={form.make} onChange={e => set('make', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Modelo *</label>
              <input className="input" value={form.model} onChange={e => set('model', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Año</label>
              <input type="number" className="input" value={form.year} onChange={e => set('year', +e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {Object.entries(VEHICLE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Combustible</label>
              <select className="input" value={form.fuelType} onChange={e => set('fuelType', e.target.value)}>
                {['Diesel', 'Gasolina', 'Gas Natural', 'Eléctrico', 'Híbrido'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Kilometraje</label>
              <input type="number" className="input" value={form.mileage} onChange={e => set('mileage', +e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Capacidad (kg)</label>
              <input type="number" className="input" value={form.capacity} onChange={e => set('capacity', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Próx. Servicio</label>
              <input type="date" className="input" value={form.nextService} onChange={e => set('nextService', e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Conductor asignado</label>
            <select className="input" value={form.driverId} onChange={e => set('driverId', e.target.value)}>
              <option value="">Sin conductor</option>
              {drivers.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button
            className="btn-primary"
            onClick={() => onSave(form)}
            disabled={loading || !form.plate || !form.make || !form.model}
          >
            {loading ? 'Guardando...' : vehicle ? 'Guardar cambios' : 'Agregar vehículo'}
          </button>
        </div>
      </div>
    </div>
  )
}
