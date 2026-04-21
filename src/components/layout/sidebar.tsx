'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  LayoutDashboard,
  Package,
  Truck,
  Car,
  Users,
  BarChart3,
  UserCircle,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN', 'MANAGER', 'USER', 'DATA_ENTRY', 'VIEW_ONLY'] },
  { href: '/inventory', icon: Package, label: 'Inventario', roles: ['ADMIN', 'MANAGER', 'USER', 'DATA_ENTRY', 'VIEW_ONLY'] },
  { href: '/logistics', icon: Truck, label: 'Logística', roles: ['ADMIN', 'MANAGER', 'USER', 'DATA_ENTRY', 'VIEW_ONLY'] },
  { href: '/fleet', icon: Car, label: 'Flota', roles: ['ADMIN', 'MANAGER', 'USER', 'DATA_ENTRY', 'VIEW_ONLY'] },
  { href: '/drivers', icon: UserCircle, label: 'Conductores', roles: ['ADMIN', 'MANAGER', 'USER', 'DATA_ENTRY', 'VIEW_ONLY'] },
  { href: '/reports', icon: BarChart3, label: 'Reportes', roles: ['ADMIN', 'MANAGER', 'VIEW_ONLY'] },
  { href: '/users', icon: Users, label: 'Usuarios', roles: ['ADMIN'] },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role ?? ''

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(role))

  return (
    <aside className="w-56 shrink-0 bg-surface-1 border-r border-border flex flex-col h-full">
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center">
            <Truck className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-text-primary text-sm">LogicSys</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {visibleItems.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(active ? 'sidebar-item-active' : 'sidebar-item')}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 text-text-tertiary" />}
            </Link>
          )
        })}
      </nav>

      {/* User info */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-7 h-7 bg-accent/20 rounded-full flex items-center justify-center text-xs font-medium text-accent">
            {session?.user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-text-primary truncate">{session?.user?.name}</p>
            <p className="text-xs text-text-tertiary truncate">{session?.user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
