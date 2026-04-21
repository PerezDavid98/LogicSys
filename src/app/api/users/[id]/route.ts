import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data = await req.json()
  const updateData: any = {
    name: data.name,
    email: data.email,
    role: data.role,
    active: data.active,
  }

  if (data.password && data.password.length >= 6) {
    updateData.password = await bcrypt.hash(data.password, 10)
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data: updateData,
  })
  const { password: _, ...safe } = user
  return NextResponse.json(safe)
}
