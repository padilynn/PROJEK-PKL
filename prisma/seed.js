const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Hapus data lama
  await prisma.savingGoal.deleteMany()
  await prisma.budget.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  // ─── Users ────────────────────────────────────────────────
  const password = await bcrypt.hash('password123', 10)

  const user = await prisma.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'budi@fintrack.com',
      password,
    },
  })
  console.log(`✅ User: ${user.email}`)

  // ─── Categories ───────────────────────────────────────────
  const categories = await prisma.category.createMany({
    data: [
      { name: 'Gaji',        type: 'income',  icon: 'salary',    color: '#10B981', userId: user.id },
      { name: 'Freelance',   type: 'income',  icon: 'briefcase', color: '#3B82F6', userId: user.id },
      { name: 'Investasi',   type: 'income',  icon: 'trending',  color: '#8B5CF6', userId: user.id },
      { name: 'Bonus',       type: 'income',  icon: 'gift',      color: '#F59E0B', userId: user.id },
      { name: 'Makanan',     type: 'expense', icon: 'utensils',  color: '#F43F5E', userId: user.id },
      { name: 'Transport',   type: 'expense', icon: 'car',       color: '#F97316', userId: user.id },
      { name: 'Belanja',     type: 'expense', icon: 'shopping',  color: '#EC4899', userId: user.id },
      { name: 'Tagihan',     type: 'expense', icon: 'file',      color: '#64748B', userId: user.id },
      { name: 'Hiburan',     type: 'expense', icon: 'film',      color: '#8B5CF6', userId: user.id },
      { name: 'Kesehatan',   type: 'expense', icon: 'heart',     color: '#F43F5E', userId: user.id },
      { name: 'Pendidikan',  type: 'expense', icon: 'book',      color: '#3B82F6', userId: user.id },
      { name: 'Listrik/Air', type: 'expense', icon: 'zap',       color: '#F59E0B', userId: user.id },
    ],
  })
  console.log(`Categories: ${categories.count}`)

  // Ambil ID kategori
  const cats = await prisma.category.findMany({ where: { userId: user.id } })
  const catByName = Object.fromEntries(cats.map(c => [c.name, c.id]))

  // ─── Helper ───────────────────────────────────────────────
  function d(year, month, day) {
    return new Date(year, month - 1, day)
  }
  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  // ─── Transactions (6 bulan terakhir) ──────────────────────
  const txData = []
  const now = new Date()
  const curYear = now.getFullYear()   // 2026
  const curMonth = now.getMonth() + 1 // 12

  for (let i = 5; i >= 0; i--) {
    let m = curMonth - i
    let y = curYear
    if (m <= 0) { m += 12; y -= 1 }

    // Income: gaji tiap bulan
    txData.push({ amount: rand(8000000, 12000000), type: 'income', description: 'Gaji bulanan', date: d(y, m, 1),  userId: user.id, categoryId: catByName['Gaji'] })

    // Freelance (tidak setiap bulan)
    if (i % 2 === 0) {
      txData.push({ amount: rand(1500000, 3000000), type: 'income', description: 'Project website', date: d(y, m, rand(5, 15)), userId: user.id, categoryId: catByName['Freelance'] })
    }
    if (i === 0) {
      txData.push({ amount: rand(2000000, 5000000), type: 'income', description: 'Bonus akhir tahun', date: d(y, m, 20), userId: user.id, categoryId: catByName['Bonus'] })
    }

    // Expenses harian
    const daysInMonth = new Date(y, m, 0).getDate()
    // Makanan: hampir tiap hari
    for (let day = 1; day <= daysInMonth; day += rand(1, 2)) {
      txData.push({ amount: rand(15000, 75000), type: 'expense', description: ['Makan siang', 'Sarapan', 'Makan malam', 'Kopi', 'Snack'][rand(0,4)], date: d(y, m, Math.min(day, daysInMonth)), userId: user.id, categoryId: catByName['Makanan'] })
    }
    // Transport
    for (let day = 1; day <= daysInMonth; day += rand(2, 4)) {
      txData.push({ amount: rand(10000, 50000), type: 'expense', description: ['Grab', 'Bensin', 'Parkir', 'Busway'][rand(0,3)], date: d(y, m, Math.min(day, daysInMonth)), userId: user.id, categoryId: catByName['Transport'] })
    }
    // Tagihan (sekali sebulan)
    txData.push({ amount: rand(300000, 600000), type: 'expense', description: 'Tagihan internet', date: d(y, m, 5), userId: user.id, categoryId: catByName['Tagihan'] })
    txData.push({ amount: rand(400000, 800000), type: 'expense', description: 'Sewa kost/rumah', date: d(y, m, 1), userId: user.id, categoryId: catByName['Tagihan'] })
    // Listrik
    txData.push({ amount: rand(150000, 350000), type: 'expense', description: 'Tagihan listrik & air', date: d(y, m, 10), userId: user.id, categoryId: catByName['Listrik/Air'] })
    // Belanja
    txData.push({ amount: rand(200000, 500000), type: 'expense', description: 'Belanja bulanan', date: d(y, m, rand(12, 20)), userId: user.id, categoryId: catByName['Belanja'] })
    if (rand(0,1)) {
      txData.push({ amount: rand(100000, 300000), type: 'expense', description: 'Baju / keperluan', date: d(y, m, rand(5, 25)), userId: user.id, categoryId: catByName['Belanja'] })
    }
    // Hiburan
    if (rand(0,1)) {
      txData.push({ amount: rand(50000, 200000), type: 'expense', description: ['Netflix', 'Bioskop', 'Spotify'][rand(0,2)], date: d(y, m, rand(3, 28)), userId: user.id, categoryId: catByName['Hiburan'] })
    }
    // Kesehatan (kadang-kadang)
    if (rand(0,2) === 0) {
      txData.push({ amount: rand(50000, 300000), type: 'expense', description: ['Obat', 'Dokter', 'Vitamin'][rand(0,2)], date: d(y, m, rand(5, 25)), userId: user.id, categoryId: catByName['Kesehatan'] })
    }
    // Pendidikan (kadang)
    if (i <= 2 && rand(0,2) === 0) {
      txData.push({ amount: rand(100000, 500000), type: 'expense', description: ['Kursus online', 'Buku', 'Udemy'][rand(0,2)], date: d(y, m, rand(5, 20)), userId: user.id, categoryId: catByName['Pendidikan'] })
    }
  }

  await prisma.transaction.createMany({ data: txData })
  console.log(`✅ Transactions: ${txData.length}`)

  // ─── Budgets (bulan ini) ───────────────────────────────────
  const thisMonthStart = new Date(curYear, curMonth - 1, 1)
  const thisMonthEnd   = new Date(curYear, curMonth, 0, 23, 59, 59)

  const expenseCats = cats.filter(c => c.type === 'expense')
  for (const cat of expenseCats) {
    const spent = await prisma.transaction.aggregate({
      where: { userId: user.id, categoryId: cat.id, type: 'expense', date: { gte: thisMonthStart, lte: thisMonthEnd } },
      _sum: { amount: true },
    })
    const spentAmt = spent._sum.amount || 0
    const budgetAmt = {
      'Makanan':     2500000,
      'Transport':   800000,
      'Belanja':     1000000,
      'Tagihan':     1500000,
      'Hiburan':     500000,
      'Kesehatan':   300000,
      'Pendidikan':  400000,
      'Listrik/Air': 400000,
    }[cat.name] || 500000

    await prisma.budget.create({
      data: { amount: budgetAmt, spent: spentAmt, month: curMonth, year: curYear, userId: user.id, categoryId: cat.id }
    })
  }
  console.log(`✅ Budgets: ${expenseCats.length} (bulan ini)`)

  // ─── Saving Goals ──────────────────────────────────────────
  await prisma.savingGoal.createMany({
    data: [
      { name: 'Dana Darurat',    targetAmount: 50000000, savedAmount: 18500000, deadline: new Date('2027-06-01'), userId: user.id },
      { name: 'Beli Laptop Baru',targetAmount: 20000000, savedAmount: 12000000, deadline: new Date('2027-03-01'), userId: user.id },
      { name: 'Liburan ke Bali', targetAmount: 8000000,  savedAmount: 3200000,  deadline: new Date('2027-07-01'), userId: user.id },
      { name: 'Beli Motor',      targetAmount: 25000000, savedAmount: 25000000, deadline: null,                   userId: user.id },
      { name: 'Investasi Saham', targetAmount: 10000000, savedAmount: 4500000,  deadline: new Date('2027-12-01'), userId: user.id },
    ],
  })
  console.log(`✅ Saving Goals: 5`)

  console.log('\n🎉 Seed selesai!')
  console.log('─────────────────────────────')
  console.log('Login dengan:')
  console.log('  Email   : budi@fintrack.com')
  console.log('  Password: password123')
  console.log('─────────────────────────────')
}

main()
  .catch(e => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
