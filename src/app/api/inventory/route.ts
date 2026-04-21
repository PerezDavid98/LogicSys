import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const items = await prisma.inventoryItem.findMany({ orderBy: { updatedAt: 'desc' } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(session.user.role))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data = await req.json()
  const item = await prisma.inventoryItem.create({
    data: {
      name: data.name,
      sku: data.sku,
      category: data.category,
      quantity: Number(data.quantity) || 0,
      minStock: Number(data.minStock) || 0,
      unit: data.unit,
      location: data.location || null,
      cost: data.cost ? Number(data.cost) : null,
      description: data.description || null,
      status: data.status || 'ACTIVE',
    },
  })
  return NextResponse.json(item, { status: 201 })
}
