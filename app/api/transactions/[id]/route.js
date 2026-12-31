import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const tx = await prisma.transaction.findFirst({
    where: { id: parseInt(id), userId: auth.id },
    include: { category: true },
  })
  if (!tx) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  return NextResponse.json(tx)
}

export async function PUT(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const existing = await prisma.transaction.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!existing) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })

  try {
    const { amount, type, description, date, categoryId } = await request.json()

    // Revert old budget if expense
    if (existing.type === 'expense') {
      const oldDate = new Date(existing.date)
      await prisma.budget.updateMany({
        where: {
          userId: auth.id,
          categoryId: existing.categoryId,
          month: oldDate.getMonth() + 1,
          year: oldDate.getFullYear(),
        },
        data: { spent: { decrement: existing.amount } }
      })
    }

    const updated = await prisma.transaction.update({
      where: { id: parseInt(id) },
      data: {
        amount: parseFloat(amount),
        type,
        description,
        date: new Date(date),
        categoryId: parseInt(categoryId),
      },
      include: { category: true },
    })

    // Apply new budget if expense
    if (type === 'expense') {
      const txDate = new Date(date)
      await prisma.budget.updateMany({
        where: {
          userId: auth.id,
          categoryId: parseInt(categoryId),
          month: txDate.getMonth() + 1,
          year: txDate.getFullYear(),
        },
        data: { spent: { increment: parseFloat(amount) } }
      })
    }

    return NextResponse.json(updated)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: 'Terjadi kesalahan' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const existing = await prisma.transaction.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!existing) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })

  if (existing.type === 'expense') {
    const txDate = new Date(existing.date)
    await prisma.budget.updateMany({
      where: {
        userId: auth.id,
        categoryId: existing.categoryId,
        month: txDate.getMonth() + 1,
        year: txDate.getFullYear(),
      },
      data: { spent: { decrement: existing.amount } }
    })
  }

  await prisma.transaction.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ message: 'Dihapus' })
}
