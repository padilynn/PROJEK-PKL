import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const where = { userId: auth.id }
  if (type) where.type = type

  const categories = await prisma.category.findMany({ where, orderBy: { name: 'asc' } })
  return NextResponse.json(categories)
}

export async function POST(request) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { name, type, icon, color } = await request.json()
  if (!name || !type) return NextResponse.json({ message: 'Data tidak lengkap' }, { status: 400 })

  const category = await prisma.category.create({
    data: { name, type, icon, color, userId: auth.id }
  })
  return NextResponse.json(category, { status: 201 })
}
