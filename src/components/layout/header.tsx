'use client'

import { signOut, useSession } from 'next-auth/react'
import { LogOut, Bell } from 'lucide-react'
import { ROLES } from '@/lib/utils'

interface HeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export default function Header({ title, subtitle, actions }: HeaderProps) {
  const { data: session } = useSession()
  const role = session?.user?.role ?? ''
  const roleInfo = ROLES[role]

  return (
    <header className="h-14 border-b border-border bg-surface-1 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-sm font-semibold text-text-primary">{title}</h1>
        {subtitle && <p className="text-xs text-text-secondary">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        {actions}

        {roleInfo && (
          <span className={`badge ${roleInfo.color} ml-2`}>{roleInfo.label}</span>
        )}

        <button className="btn-ghost p-2" title="Notificaciones">
          <Bell className="w-4 h-4" />
        </button>

        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="btn-ghost p-2 text-text-tertiary hover:text-error"
          title="Cerrar sesión"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
