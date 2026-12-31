import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { signToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Semua field harus diisi' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: 'Email sudah terdaftar' }, { status: 400 })
    }

    const hashed = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { name, email, password: hashed }
    })

    // Create default categories
    const defaultCategories = [
      { name: 'Gaji', type: 'income', icon: '💰', color: '#22C55E' },
      { name: 'Freelance', type: 'income', icon: '💼', color: '#22C55E' },
      { name: 'Investasi', type: 'income', icon: '📈', color: '#22C55E' },
      { name: 'Makanan', type: 'expense', icon: '🍔', color: '#EF4444' },
      { name: 'Transport', type: 'expense', icon: '🚗', color: '#EF4444' },
      { name: 'Belanja', type: 'expense', icon: '🛍️', color: '#EF4444' },
      { name: 'Tagihan', type: 'expense', icon: '📋', color: '#EF4444' },
      { name: 'Hiburan', type: 'expense', icon: '🎬', color: '#EF4444' },
      { name: 'Kesehatan', type: 'expense', icon: '🏥', color: '#EF4444' },
      { name: 'Pendidikan', type: 'expense', icon: '📚', color: '#EF4444' },
    ]

    await prisma.category.createMany({
      data: defaultCategories.map(c => ({ ...c, userId: user.id }))
    })

    const token = signToken({ id: user.id, email: user.email, name: user.name })
    const cookieStore = await cookies()
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return NextResponse.json({ message: 'Registrasi berhasil', user: { id: user.id, name: user.name, email: user.email } })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
