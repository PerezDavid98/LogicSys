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
  const vehicle = await prisma.vehicle.update({
    where: { id: params.id },
    data: {
      plate: data.plate,
      make: data.make,
      model: data.model,
      year: Number(data.year),
      type: data.type,
      status: data.status,
      mileage: Number(data.mileage),
      fuelType: data.fuelType,
      capacity: data.capacity ? Number(data.capacity) : null,
      driverId: data.driverId || null,
      nextService: data.nextService ? new Date(data.nextService) : null,
    },
  })
  return NextResponse.json(vehicle)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.vehicle.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
