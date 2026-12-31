import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') || ''
  const type = searchParams.get('type') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const month = searchParams.get('month') || ''
  const year = searchParams.get('year') || ''
  const limit = parseInt(searchParams.get('limit') || '50')
  const page = parseInt(searchParams.get('page') || '1')

  const where = { userId: auth.id }
  if (search) {
    where.description = { contains: search }
  }
  if (type) where.type = type
  if (categoryId) where.categoryId = parseInt(categoryId)
  if (month && year) {
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1)
    const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59)
    where.date = { gte: startDate, lte: endDate }
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ])

  return NextResponse.json({ transactions, total, page, limit })
}

export async function POST(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  try {
    const { amount, type, description, date, categoryId } = await request.json()

    if (!amount || !type || !date || !categoryId) {
      return NextResponse.json({ message: 'Data tidak lengkap' }, { status: 400 })
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parseFloat(amount),
        type,
        description,
        date: new Date(date),
        userId: auth.id,
        categoryId: parseInt(categoryId),
      },
      include: { category: true },
    })

    // Update budget spent if expense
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

    return NextResponse.json(transaction, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: 'Terjadi kesalahan' }, { status: 500 })
  }
}
