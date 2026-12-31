import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function PUT(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { name, email, currentPassword, newPassword } = await request.json()

  const user = await prisma.user.findUnique({ where: { id: auth.id } })
  if (!user) return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 })

  const updateData = { name, email }

  if (newPassword) {
    if (!currentPassword) return NextResponse.json({ message: 'Password lama diperlukan' }, { status: 400 })
    const valid = await bcrypt.compare(currentPassword, user.password)
    if (!valid) return NextResponse.json({ message: 'Password lama salah' }, { status: 400 })
    updateData.password = await bcrypt.hash(newPassword, 10)
  }

  const updated = await prisma.user.update({
    where: { id: auth.id },
    data: updateData,
    select: { id: true, name: true, email: true, avatar: true },
  })

  return NextResponse.json(updated)
}
