'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { formatRupiah, getMonthName } from '@/lib/format'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

const PIE_COLORS = ['#3B82F6','#10B981','#F43F5E','#F59E0B','#8B5CF6','#EC4899','#14B8A6','#F97316']

const tooltipStyle = {
  contentStyle: {
    background: '#0F1623', border: '1px solid #1A2540',
    borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
    fontSize: 12, color: '#F0F4FF',
  },
  labelStyle: { color: '#8B9FC5', marginBottom: 4 },
}

function IconWallet() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 10h.01M2 10h16"/></svg>
}
function IconArrowDown() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
}
function IconArrowUp() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
}
function IconScale() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M6 6l-3 6a3 3 0 006 0L6 6zM18 6l-3 6a3 3 0 006 0L18 6zM3 21h18"/></svg>
}
function IconBarChart() {
  return <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
}
function IconReceipt() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16l3-2 2 2 2-2 2 2 2-2 3 2V4a2 2 0 00-2-2z"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/></svg>
}

export default function DashboardPage() {
  const [month, setMonth] = useState(null)
  const [year, setYear]   = useState(null)
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const now = new Date()
    setMonth(now.getMonth() + 1)
    setYear(now.getFullYear())
  }, [])

  useEffect(() => {
    if (!month || !year) return
    setLoading(true)
    axios.get(`/api/dashboard?month=${month}&year=${year}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [month, year])

  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years  = [2023, 2024, 2025, 2026, 2027]

  if (loading || !month || !year) return <LoadingSpinner fullPage />

  const stats = [
    { label: 'Total Saldo',           value: data.totalBalance,  color: '#3B82F6', Icon: IconWallet,   sub: 'Semua waktu' },
    { label: 'Pemasukan Bulan Ini',   value: data.totalIncome,   color: '#10B981', Icon: IconArrowDown, sub: `${getMonthName(month)} ${year}` },
    { label: 'Pengeluaran Bulan Ini', value: data.totalExpense,  color: '#F43F5E', Icon: IconArrowUp,   sub: `${getMonthName(month)} ${year}` },
    { label: 'Selisih',               value: data.balance,       color: data.balance >= 0 ? '#10B981' : '#F43F5E', Icon: IconScale, sub: 'Income - Expense' },
  ]

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1400 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Dashboard</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>Ringkasan keuangan {getMonthName(month)} {year}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ val: month, opts: months, label: m => getMonthName(m), set: setMonth },
            { val: year,  opts: years,  label: y => y,               set: setYear  }].map((s, i) => (
            <select key={i} value={s.val} onChange={e => s.set(parseInt(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: 10, fontSize: 13, background: '#0F1623', border: '1px solid #1A2540', color: '#F0F4FF', cursor: 'pointer', outline: 'none' }}>
              {s.opts.map(o => <option key={o} value={o}>{s.label(o)}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }} className="stats-grid stagger">
        {stats.map((s, i) => (
          <div key={i} className="fade-up" style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.color, opacity: 0.07, filter: 'blur(16px)', pointerEvents: 'none' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>
                <s.Icon />
              </div>
            </div>
            <p style={{ fontSize: 11, color: '#4B5A7A', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: s.color, letterSpacing: '-0.5px', lineHeight: 1.2 }}>{formatRupiah(s.value)}</p>
            <p style={{ fontSize: 11, color: '#2A3755', marginTop: 4 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginBottom: 16 }} className="chart-grid">
        {/* Area chart */}
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF' }}>Arus Kas Harian</p>
            <p style={{ fontSize: 12, color: '#4B5A7A' }}>{getMonthName(month)} {year}</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.dailyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                {[['inc','#10B981'],['exp','#F43F5E']].map(([id,c]) => (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={c} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={c} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2540" vertical={false} />
              <XAxis dataKey="day" stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} />
              <YAxis stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? '0' : `${(v/1e6).toFixed(1)}M`} />
              <Tooltip {...tooltipStyle} formatter={v => [formatRupiah(v)]} />
              <Area type="monotone" dataKey="income"  stroke="#10B981" fill="url(#inc)" strokeWidth={2} name="Pemasukan"   dot={false} activeDot={{ r: 4, fill: '#10B981' }} />
              <Area type="monotone" dataKey="expense" stroke="#F43F5E" fill="url(#exp)" strokeWidth={2} name="Pengeluaran" dot={false} activeDot={{ r: 4, fill: '#F43F5E' }} />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 20, marginTop: 12, paddingLeft: 4 }}>
            {[['#10B981','Pemasukan'],['#F43F5E','Pengeluaran']].map(([c,l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 24, height: 3, borderRadius: 99, background: c }} />
                <span style={{ fontSize: 11, color: '#4B5A7A' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pie chart */}
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Per Kategori</p>
          <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 16 }}>Pengeluaran bulan ini</p>
          {data.categoryData?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={data.categoryData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="amount" paddingAngle={3} strokeWidth={0}>
                    {data.categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...tooltipStyle} formatter={v => [formatRupiah(v)]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {data.categoryData.slice(0, 5).map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: '#8B9FC5' }}>{c.name}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#F0F4FF' }}>{formatRupiah(c.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 180, color: '#2A3755' }}>
              <div style={{ marginBottom: 8, opacity: 0.4 }}><IconBarChart /></div>
              <p style={{ fontSize: 13 }}>Belum ada data</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="chart-grid2">
        {/* Bar chart */}
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Tren Bulanan</p>
          <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 16 }}>6 bulan terakhir</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.monthlyTrend} margin={{ left: -20, right: 5, top: 5, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2540" vertical={false} />
              <XAxis dataKey="month" stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} />
              <YAxis stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? '0' : `${(v/1e6).toFixed(0)}M`} />
              <Tooltip {...tooltipStyle} formatter={v => [formatRupiah(v)]} />
              <Bar dataKey="income"  fill="#10B981" radius={[4,4,0,0]} name="Pemasukan"   maxBarSize={28} />
              <Bar dataKey="expense" fill="#F43F5E" radius={[4,4,0,0]} name="Pengeluaran" maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent transactions */}
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF' }}>Transaksi Terbaru</p>
              <p style={{ fontSize: 12, color: '#4B5A7A' }}>5 aktivitas terakhir</p>
            </div>
            <a href="/transactions" style={{ fontSize: 12, color: '#3B82F6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              Lihat semua
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {data.recentTransactions?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#2A3755' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8, opacity: 0.4 }}><IconReceipt /></div>
                <p style={{ fontSize: 13 }}>Belum ada transaksi</p>
              </div>
            ) : data.recentTransactions.map((tx, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < data.recentTransactions.length - 1 ? '1px solid #1A2540' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: tx.type === 'income' ? '#10B98115' : '#F43F5E15', display: 'flex', alignItems: 'center', justifyContent: 'center', color: tx.type === 'income' ? '#10B981' : '#F43F5E' }}>
                    {tx.type === 'income' ? <IconArrowDown /> : <IconArrowUp />}
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#F0F4FF', lineHeight: 1.3 }}>{tx.description || tx.category?.name}</p>
                    <p style={{ fontSize: 11, color: '#4B5A7A' }}>{tx.category?.name} · {new Date(tx.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</p>
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: tx.type === 'income' ? '#10B981' : '#F43F5E', flexShrink: 0 }}>
                  {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
