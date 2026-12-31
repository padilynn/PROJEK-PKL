import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function PUT(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const goal = await prisma.savingGoal.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!goal) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  const { name, targetAmount, savedAmount, deadline } = await request.json()
  const updated = await prisma.savingGoal.update({
    where: { id: parseInt(id) },
    data: {
      name,
      targetAmount: parseFloat(targetAmount),
      savedAmount: parseFloat(savedAmount || 0),
      deadline: deadline ? new Date(deadline) : null,
    }
  })
  return NextResponse.json(updated)
}

export async function DELETE(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const goal = await prisma.savingGoal.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!goal) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  await prisma.savingGoal.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ message: 'Dihapus' })
}
