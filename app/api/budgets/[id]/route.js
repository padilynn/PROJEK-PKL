import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function PUT(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const { amount } = await request.json()
  const budget = await prisma.budget.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!budget) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  const updated = await prisma.budget.update({
    where: { id: parseInt(id) },
    data: { amount: parseFloat(amount) },
    include: { category: true },
  })
  return NextResponse.json(updated)
}

export async function DELETE(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const budget = await prisma.budget.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!budget) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  await prisma.budget.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ message: 'Dihapus' })
}
