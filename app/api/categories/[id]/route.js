import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function PUT(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const { name, type, icon, color } = await request.json()
  const cat = await prisma.category.findFirst({ where: { id: parseInt(id), userId: auth.id } })
  if (!cat) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  const updated = await prisma.category.update({ where: { id: parseInt(id) }, data: { name, type, icon, color } })
  return NextResponse.json(updated)
}

export async function DELETE(request, { params }) {
  const auth = await getAuthUser()
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const catId = parseInt(id)

  const cat = await prisma.category.findFirst({ where: { id: catId, userId: auth.id } })
  if (!cat) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })

  // Cek apakah masih ada transaksi atau anggaran yang menggunakan kategori ini
  const [txCount, budgetCount] = await Promise.all([
    prisma.transaction.count({ where: { categoryId: catId } }),
    prisma.budget.count({ where: { categoryId: catId } }),
  ])

  if (txCount > 0 || budgetCount > 0) {
    const parts = []
    if (txCount > 0)    parts.push(`${txCount} transaksi`)
    if (budgetCount > 0) parts.push(`${budgetCount} anggaran`)
    return NextResponse.json(
      { message: `Kategori tidak dapat dihapus karena masih digunakan oleh ${parts.join(' dan ')}. Hapus data tersebut terlebih dahulu.` },
      { status: 409 }
    )
  }

  await prisma.category.delete({ where: { id: catId } })
  return NextResponse.json({ message: 'Dihapus' })
}
