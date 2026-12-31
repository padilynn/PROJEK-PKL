import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const goals = await prisma.savingGoal.findMany({
    where: { userId: auth.id },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(goals)
}

export async function POST(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { name, targetAmount, savedAmount, deadline } = await request.json()
  if (!name || !targetAmount)
    return NextResponse.json({ message: 'Data tidak lengkap' }, { status: 400 })
  const goal = await prisma.savingGoal.create({
    data: {
      name,
      targetAmount: parseFloat(targetAmount),
      savedAmount: parseFloat(savedAmount || 0),
      deadline: deadline ? new Date(deadline) : null,
      userId: auth.id,
    }
  })
  return NextResponse.json(goal, { status: 201 })
}
