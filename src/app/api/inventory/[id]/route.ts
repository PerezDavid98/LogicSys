import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(session.user.role))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data = await req.json()
  const item = await prisma.inventoryItem.update({
    where: { id: params.id },
    data: {
      name: data.name,
      sku: data.sku,
      category: data.category,
      quantity: Number(data.quantity),
      minStock: Number(data.minStock),
      unit: data.unit,
      location: data.location || null,
      cost: data.cost ? Number(data.cost) : null,
      description: data.description || null,
      status: data.status,
    },
  })
  return NextResponse.json(item)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.inventoryItem.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
