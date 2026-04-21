'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus, Search, AlertTriangle, Edit2, Trash2, Filter, Package
} from 'lucide-react'
import { formatCurrency, INVENTORY_STATUS } from '@/lib/utils'
import type { InventoryItem } from '@prisma/client'

interface Props {
  items: InventoryItem[]
  canEdit: boolean
  role: string
}

const CATEGORIES = ['Todos', 'Repuestos', 'Lubricantes', 'Llantas', 'Frenos', 'Electrico', 'Combustible', 'Seguridad']

export default function InventoryClient({ items, canEdit, role }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todos')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<InventoryItem | null>(null)
  const [loading, setLoading] = useState(false)

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'Todos' || item.category === category
    return matchSearch && matchCat
  })

  const lowStock = items.filter(i => i.quantity <= i.minStock)

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este artículo del inventario?')) return
    setLoading(true)
    await fetch(`/api/inventory/${id}`, { method: 'DELETE' })
    router.refresh()
    setLoading(false)
  }

  async function handleSave(data: Partial<InventoryItem>) {
    setLoading(true)
    if (editing) {
      await fetch(`/api/inventory/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/inventory', {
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
      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="flex items-start gap-2 bg-warning/10 border border-warning/20 rounded-lg p-3">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <p className="text-sm text-warning">
            <strong>{lowStock.length} artículos</strong> están por debajo del stock mínimo:{' '}
            {lowStock.slice(0, 3).map(i => i.name).join(', ')}
            {lowStock.length > 3 ? ` y ${lowStock.length - 3} más` : ''}
          </p>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Buscar por nombre o SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-tertiary" />
          <select
            className="input w-auto"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {canEdit && (
          <button
            className="btn-primary"
            onClick={() => { setEditing(null); setShowForm(true) }}
          >
            <Plus className="w-4 h-4" />
            Agregar artículo
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface-2/50">
              <th className="table-header">SKU</th>
              <th className="table-header">Artículo</th>
              <th className="table-header">Categoría</th>
              <th className="table-header text-right">Cantidad</th>
              <th className="table-header text-right">Mín.</th>
              <th className="table-header">Unidad</th>
              <th className="table-header">Ubicación</th>
              <th className="table-header text-right">Costo</th>
              <th className="table-header">Estado</th>
              {canEdit && <th className="table-header"></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-text-tertiary">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No se encontraron artículos</p>
                </td>
              </tr>
            ) : filtered.map(item => {
              const isLow = item.quantity <= item.minStock
              const st = INVENTORY_STATUS[item.status] ?? INVENTORY_STATUS.ACTIVE
              return (
                <tr key={item.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="table-cell font-mono text-xs text-text-secondary">{item.sku}</td>
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-text-primary">{item.name}</p>
                      {item.description && <p className="text-xs text-text-tertiary">{item.description}</p>}
                    </div>
                  </td>
                  <td className="table-cell text-text-secondary">{item.category}</td>
                  <td className={`table-cell text-right font-medium ${isLow ? 'text-warning' : 'text-text-primary'}`}>
                    {isLow && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                    {item.quantity}
                  </td>
                  <td className="table-cell text-right text-text-secondary">{item.minStock}</td>
                  <td className="table-cell text-text-secondary">{item.unit}</td>
                  <td className="table-cell text-text-tertiary">{item.location ?? '-'}</td>
                  <td className="table-cell text-right text-text-secondary">{formatCurrency(item.cost)}</td>
                  <td className="table-cell">
                    <span className={`badge ${st.color}`}>{st.label}</span>
                  </td>
                  {canEdit && (
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button
                          className="btn-ghost p-1.5"
                          onClick={() => { setEditing(item); setShowForm(true) }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {role === 'ADMIN' && (
                          <button
                            className="btn-ghost p-1.5 hover:text-error"
                            onClick={() => handleDelete(item.id)}
                          >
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

      {/* Modal form */}
      {showForm && (
        <InventoryForm
          item={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null) }}
          loading={loading}
        />
      )}
    </main>
  )
}

function InventoryForm({
  item, onSave, onClose, loading
}: {
  item: InventoryItem | null
  onSave: (data: any) => void
  onClose: () => void
  loading: boolean
}) {
  const [form, setForm] = useState({
    name: item?.name ?? '',
    sku: item?.sku ?? '',
    category: item?.category ?? 'Repuestos',
    quantity: item?.quantity ?? 0,
    minStock: item?.minStock ?? 0,
    unit: item?.unit ?? 'Unidades',
    location: item?.location ?? '',
    cost: item?.cost ?? '',
    description: item?.description ?? '',
    status: item?.status ?? 'ACTIVE',
  })

  function set(key: string, value: any) {
    setForm(f => ({ ...f, [key]: value }))
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">
            {item ? 'Editar artículo' : 'Nuevo artículo'}
          </h3>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Nombre *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">SKU *</label>
              <input className="input font-mono" value={form.sku} onChange={e => set('sku', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Categoría</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                {['Repuestos', 'Lubricantes', 'Llantas', 'Frenos', 'Electrico', 'Combustible', 'Seguridad', 'Otros'].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Unidad</label>
              <input className="input" value={form.unit} onChange={e => set('unit', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Cantidad</label>
              <input type="number" className="input" value={form.quantity} onChange={e => set('quantity', +e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Stock Mínimo</label>
              <input type="number" className="input" value={form.minStock} onChange={e => set('minStock', +e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Costo (₡)</label>
              <input type="number" className="input" value={form.cost} onChange={e => set('cost', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Ubicación</label>
              <input className="input" value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="ACTIVE">Activo</option>
                <option value="INACTIVE">Inactivo</option>
                <option value="DISCONTINUED">Descontinuado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Descripción</label>
            <textarea
              className="input resize-none"
              rows={2}
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button
            className="btn-primary"
            onClick={() => onSave(form)}
            disabled={loading || !form.name || !form.sku}
          >
            {loading ? 'Guardando...' : item ? 'Guardar cambios' : 'Crear artículo'}
          </button>
        </div>
      </div>
    </div>
  )
}
