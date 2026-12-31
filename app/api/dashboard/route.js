import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = parseInt(searchParams.get('month') || new Date().getMonth() + 1)
  const year = parseInt(searchParams.get('year') || new Date().getFullYear())

  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0, 23, 59, 59)

  // Total income & expense this month
  const [incomeResult, expenseResult] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId: auth.id, type: 'income', date: { gte: startDate, lte: endDate } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId: auth.id, type: 'expense', date: { gte: startDate, lte: endDate } },
      _sum: { amount: true },
    }),
  ])

  const totalIncome = incomeResult._sum.amount || 0
  const totalExpense = expenseResult._sum.amount || 0
  const balance = totalIncome - totalExpense

  // All-time balance
  const [allIncome, allExpense] = await Promise.all([
    prisma.transaction.aggregate({ where: { userId: auth.id, type: 'income' }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: auth.id, type: 'expense' }, _sum: { amount: true } }),
  ])
  const totalBalance = (allIncome._sum.amount || 0) - (allExpense._sum.amount || 0)

  // Daily chart data for the month
  const transactions = await prisma.transaction.findMany({
    where: { userId: auth.id, date: { gte: startDate, lte: endDate } },
    orderBy: { date: 'asc' },
  })

  const dailyMap = {}
  transactions.forEach(tx => {
    const day = new Date(tx.date).getDate()
    if (!dailyMap[day]) dailyMap[day] = { income: 0, expense: 0 }
    dailyMap[day][tx.type] += tx.amount
  })

  const daysInMonth = new Date(year, month, 0).getDate()
  const dailyData = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    income: dailyMap[i + 1]?.income || 0,
    expense: dailyMap[i + 1]?.expense || 0,
  }))

  // Category breakdown expenses
  const categoryExpenses = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: { userId: auth.id, type: 'expense', date: { gte: startDate, lte: endDate } },
    _sum: { amount: true },
  })

  const categoryIds = categoryExpenses.map(c => c.categoryId)
  const categories = await prisma.category.findMany({ where: { id: { in: categoryIds } } })
  const catMap = Object.fromEntries(categories.map(c => [c.id, c]))

  const categoryData = categoryExpenses.map(c => ({
    name: catMap[c.categoryId]?.name || 'Lainnya',
    icon: catMap[c.categoryId]?.icon || '📦',
    color: catMap[c.categoryId]?.color || '#64748B',
    amount: c._sum.amount,
  })).sort((a, b) => b.amount - a.amount)

  // Monthly trend (last 6 months)
  const monthlyTrend = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1)
    const m = d.getMonth() + 1
    const y = d.getFullYear()
    const s = new Date(y, m - 1, 1)
    const e = new Date(y, m, 0, 23, 59, 59)
    const [inc, exp] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId: auth.id, type: 'income', date: { gte: s, lte: e } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId: auth.id, type: 'expense', date: { gte: s, lte: e } }, _sum: { amount: true } }),
    ])
    monthlyTrend.push({
      month: `${m}/${y}`,
      income: inc._sum.amount || 0,
      expense: exp._sum.amount || 0,
    })
  }

  // Recent transactions
  const recentTransactions = await prisma.transaction.findMany({
    where: { userId: auth.id },
    include: { category: true },
    orderBy: { date: 'desc' },
    take: 5,
  })

  return NextResponse.json({
    totalBalance,
    totalIncome,
    totalExpense,
    balance,
    dailyData,
    categoryData,
    monthlyTrend,
    recentTransactions,
  })
}
