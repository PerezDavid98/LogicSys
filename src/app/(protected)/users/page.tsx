import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import Header from '@/components/layout/header'
import UsersClient from './users-client'

export default async function UsersPage() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'ADMIN') redirect('/dashboard')

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
  })

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Usuarios" subtitle={`${users.length} usuarios registrados`} />
      <UsersClient users={users} />
    </div>
  )
}
