'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, UserCircle, Edit2, Trash2 } from 'lucide-react'
import { DRIVER_STATUS } from '@/lib/utils'

export default function DriversClient({ drivers, canEdit, role }: any) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const filtered = drivers.filter((d: any) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.license.toLowerCase().includes(search.toLowerCase()) ||
    d.phone.includes(search)
  )

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este conductor?')) return
    await fetch(`/api/drivers/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  async function handleSave(data: any) {
    setLoading(true)
    if (editing) {
      await fetch(`/api/drivers/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/drivers', {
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
      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(DRIVER_STATUS).map(([key, val]) => {
          const count = drivers.filter((d: any) => d.status === key).length
          return (
            <div key={key} className="card p-3">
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
            placeholder="Buscar nombre, licencia, teléfono..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {canEdit && (
          <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true) }}>
            <Plus className="w-4 h-4" />
            Agregar conductor
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface-2/50">
              <th className="table-header">Nombre</th>
              <th className="table-header">Licencia</th>
              <th className="table-header">Teléfono</th>
              <th className="table-header">Email</th>
              <th className="table-header">Estado</th>
              <th className="table-header">Vehículos</th>
              {canEdit && <th className="table-header"></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-text-tertiary">
                  <UserCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No se encontraron conductores</p>
                </td>
              </tr>
            ) : filtered.map((d: any) => {
              const st = DRIVER_STATUS[d.status]
              return (
                <tr key={d.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-accent/10 rounded-full flex items-center justify-center text-xs font-medium text-accent">
                        {d.name.charAt(0)}
                      </div>
                      <span className="font-medium text-text-primary">{d.name}</span>
                    </div>
                  </td>
                  <td className="table-cell font-mono text-xs text-text-secondary">{d.license}</td>
                  <td className="table-cell text-text-secondary">{d.phone}</td>
                  <td className="table-cell text-text-tertiary text-xs">{d.email ?? '-'}</td>
                  <td className="table-cell">
                    <span className={`badge ${st?.color ?? ''}`}>{st?.label ?? d.status}</span>
                  </td>
                  <td className="table-cell text-text-secondary">
                    {d.vehicles?.length > 0
                      ? d.vehicles.map((v: any) => v.plate).join(', ')
                      : <span className="text-text-tertiary">Sin asignar</span>
                    }
                  </td>
                  {canEdit && (
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost p-1.5" onClick={() => { setEditing(d); setShowForm(true) }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {role === 'ADMIN' && (
                          <button className="btn-ghost p-1.5 hover:text-error" onClick={() => handleDelete(d.id)}>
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
        <DriverForm
          driver={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null) }}
          loading={loading}
        />
      )}
    </main>
  )
}

function DriverForm({ driver, onSave, onClose, loading }: any) {
  const [form, setForm] = useState({
    name: driver?.name ?? '',
    license: driver?.license ?? '',
    phone: driver?.phone ?? '',
    email: driver?.email ?? '',
    status: driver?.status ?? 'AVAILABLE',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">
            {driver ? 'Editar conductor' : 'Nuevo conductor'}
          </h3>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Nombre completo *</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Nº de licencia *</label>
              <input className="input font-mono" value={form.license} onChange={e => set('license', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {Object.entries(DRIVER_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Teléfono *</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button
            className="btn-primary"
            onClick={() => onSave(form)}
            disabled={loading || !form.name || !form.license || !form.phone}
          >
            {loading ? 'Guardando...' : driver ? 'Guardar cambios' : 'Agregar conductor'}
          </button>
        </div>
      </div>
    </div>
  )
}
