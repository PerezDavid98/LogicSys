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
  const updateData: any = {}

  if (data.origin !== undefined) updateData.origin = data.origin
  if (data.destination !== undefined) updateData.destination = data.destination
  if (data.status !== undefined) {
    updateData.status = data.status
    if (data.status === 'IN_TRANSIT') updateData.departedAt = new Date()
    if (data.status === 'DELIVERED') updateData.arrivedAt = new Date()
  }
  if (data.weight !== undefined) updateData.weight = data.weight ? Number(data.weight) : null
  if (data.vehicleId !== undefined) updateData.vehicleId = data.vehicleId || null
  if (data.driverId !== undefined) updateData.driverId = data.driverId || null
  if (data.scheduledAt !== undefined) updateData.scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null
  if (data.notes !== undefined) updateData.notes = data.notes || null

  const shipment = await prisma.shipment.update({
    where: { id: params.id },
    data: updateData,
  })
  return NextResponse.json(shipment)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.shipment.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
