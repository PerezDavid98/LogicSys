import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

function generateTrackingNo() {
  const year = new Date().getFullYear()
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `TRK-${year}-${rand}`
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const shipments = await prisma.shipment.findMany({
    orderBy: { createdAt: 'desc' },
    include: { vehicle: true, driver: true, items: true },
  })
  return NextResponse.json(shipments)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(session.user.role))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data = await req.json()
  const shipment = await prisma.shipment.create({
    data: {
      trackingNo: generateTrackingNo(),
      origin: data.origin,
      destination: data.destination,
      status: data.status || 'PENDING',
      weight: data.weight ? Number(data.weight) : null,
      vehicleId: data.vehicleId || null,
      driverId: data.driverId || null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      notes: data.notes || null,
    },
  })
  return NextResponse.json(shipment, { status: 201 })
}
