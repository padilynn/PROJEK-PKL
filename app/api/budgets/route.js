import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(request.url)
  const month = parseInt(searchParams.get('month') || new Date().getMonth() + 1)
  const year = parseInt(searchParams.get('year') || new Date().getFullYear())

  const budgets = await prisma.budget.findMany({
    where: { userId: auth.id, month, year },
    include: { category: true },
  })
  return NextResponse.json(budgets)
}

export async function POST(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { amount, month, year, categoryId } = await request.json()
  if (!amount || !month || !year || !categoryId)
    return NextResponse.json({ message: 'Data tidak lengkap' }, { status: 400 })

  // Calculate already spent in that month
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0, 23, 59, 59)
  const spentResult = await prisma.transaction.aggregate({
    where: { userId: auth.id, categoryId: parseInt(categoryId), type: 'expense', date: { gte: startDate, lte: endDate } },
    _sum: { amount: true },
  })
  const spent = spentResult._sum.amount || 0

  const existing = await prisma.budget.findFirst({
    where: { userId: auth.id, categoryId: parseInt(categoryId), month: parseInt(month), year: parseInt(year) }
  })
  if (existing) {
    const updated = await prisma.budget.update({
      where: { id: existing.id },
      data: { amount: parseFloat(amount), spent },
      include: { category: true },
    })
    return NextResponse.json(updated)
  }

  const budget = await prisma.budget.create({
    data: { amount: parseFloat(amount), spent, month: parseInt(month), year: parseInt(year), userId: auth.id, categoryId: parseInt(categoryId) },
    include: { category: true },
  })
  return NextResponse.json(budget, { status: 201 })
}
