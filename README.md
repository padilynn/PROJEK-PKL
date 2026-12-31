# FinTrack – Personal Finance Management

Aplikasi manajemen keuangan pribadi modern dengan dark mode.

## Stack
- **Frontend**: Next.js 16 (App Router) + React + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MySQL + Prisma ORM
- **Charts**: Recharts
- **Auth**: JWT (bcryptjs + jsonwebtoken)
- **Export**: jsPDF + xlsx

## Setup

### 1. Buat Database MySQL
```sql
CREATE DATABASE fintrack;
```

### 2. Konfigurasi `.env`
Edit file `.env` dan sesuaikan koneksi MySQL:
```
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/fintrack"
JWT_SECRET="fintrack-super-secret-jwt-key-2024"
```

### 3. Jalankan Migrasi Database
```bash
npx prisma migrate dev --name init
```

### 4. Jalankan Aplikasi
```bash
npm run dev
```

Buka **http://localhost:3000**

## Fitur
- ✅ Login & Register dengan JWT
- ✅ Dashboard dengan grafik interaktif
- ✅ CRUD Transaksi (pemasukan & pengeluaran)
- ✅ Manajemen Kategori
- ✅ Anggaran Bulanan dengan progress bar
- ✅ Target Tabungan
- ✅ Laporan Keuangan + Export PDF & Excel
- ✅ Profil & Ganti Password
- ✅ Sidebar navigation responsive
- ✅ Format Rupiah (IDR)
- ✅ Dark Mode
