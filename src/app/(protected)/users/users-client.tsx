'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Users, Edit2, Trash2, ShieldCheck } from 'lucide-react'
import { ROLES, formatDate } from '@/lib/utils'

export default function UsersClient({ users }: { users: any[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  async function handleDelete(id: string) {
    if (!confirm('¿Desactivar este usuario?')) return
    await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: false }),
    })
    router.refresh()
  }

  async function handleSave(data: any) {
    setLoading(true)
    if (editing) {
      await fetch(`/api/users/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/users', {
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
      {/* Role summary */}
      <div className="grid grid-cols-5 gap-3">
        {Object.entries(ROLES).map(([key, val]) => {
          const count = users.filter(u => u.role === key).length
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
            placeholder="Buscar nombre o email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-4 h-4" />
          Nuevo usuario
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface-2/50">
              <th className="table-header">Usuario</th>
              <th className="table-header">Email</th>
              <th className="table-header">Rol</th>
              <th className="table-header">Estado</th>
              <th className="table-header">Creado</th>
              <th className="table-header"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-text-tertiary">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No se encontraron usuarios</p>
                </td>
              </tr>
            ) : filtered.map(u => {
              const roleInfo = ROLES[u.role]
              return (
                <tr key={u.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-accent/10 rounded-full flex items-center justify-center text-xs font-medium text-accent">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{u.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell text-text-secondary">{u.email}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5">
                      {u.role === 'ADMIN' && <ShieldCheck className="w-3 h-3 text-accent" />}
                      <span className={`badge ${roleInfo?.color ?? ''}`}>{roleInfo?.label ?? u.role}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${u.active ? 'bg-success/20 text-success' : 'bg-error/20 text-error'}`}>
                      {u.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="table-cell text-text-tertiary text-xs">{formatDate(u.createdAt)}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button className="btn-ghost p-1.5" onClick={() => { setEditing(u); setShowForm(true) }}>
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {u.active && (
                        <button className="btn-ghost p-1.5 hover:text-error" onClick={() => handleDelete(u.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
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

      {showForm && (
        <UserForm
          user={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null) }}
          loading={loading}
        />
      )}
    </main>
  )
}

function UserForm({ user, onSave, onClose, loading }: any) {
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
    role: user?.role ?? 'USER',
    active: user?.active ?? true,
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">
            {user ? 'Editar usuario' : 'Nuevo usuario'}
          </h3>
          <button className="btn-ghost p-1" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Nombre completo *</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Correo electrónico *</label>
            <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>

          <div>
            <label className="block text-xs text-text-secondary mb-1.5">
              {user ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}
            </label>
            <input
              type="password"
              className="input"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder={user ? '••••••••' : 'Mínimo 6 caracteres'}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Rol</label>
              <select className="input" value={form.role} onChange={e => set('role', e.target.value)}>
                {Object.entries(ROLES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Estado</label>
              <select className="input" value={form.active ? 'true' : 'false'} onChange={e => set('active', e.target.value === 'true')}>
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button
            className="btn-primary"
            onClick={() => onSave(form)}
            disabled={loading || !form.name || !form.email || (!user && !form.password)}
          >
            {loading ? 'Guardando...' : user ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </div>
      </div>
    </div>
  )
}
