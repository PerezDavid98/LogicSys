import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import InventoryClient from './inventory-client'

export default async function InventoryPage() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role ?? ''

  const items = await prisma.inventoryItem.findMany({
    orderBy: { updatedAt: 'desc' },
  })

  const canEdit = ['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(role)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Inventario" subtitle={`${items.length} artículos registrados`} />
      <InventoryClient items={items} canEdit={canEdit} role={role} />
    </div>
  )
}
