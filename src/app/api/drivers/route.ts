import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['ADMIN', 'MANAGER', 'DATA_ENTRY'].includes(session.user.role))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data = await req.json()
  const driver = await prisma.driver.create({
    data: {
      name: data.name,
      license: data.license,
      phone: data.phone,
      email: data.email || null,
      status: data.status || 'AVAILABLE',
    },
  })
  return NextResponse.json(driver, { status: 201 })
}
