'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { formatRupiah, getMonthName } from '@/lib/format'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'

const PIE_COLORS = ['#3B82F6','#10B981','#F43F5E','#F59E0B','#8B5CF6','#EC4899','#14B8A6','#F97316']
const TT = {
  contentStyle: { background: '#0F1623', border: '1px solid #1A2540', borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', fontSize: 12, color: '#F0F4FF' },
  labelStyle: { color: '#8B9FC5', marginBottom: 4 },
}

function IconIncome()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg> }
function IconExpense() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg> }
function IconScale()   { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M6 6l-3 6a3 3 0 006 0L6 6zM18 6l-3 6a3 3 0 006 0L18 6zM3 21h18"/></svg> }
function IconList()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg> }
function IconPDF()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg> }
function IconExcel()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg> }

export default function ReportsPage() {
  const [month, setMonth] = useState(null)
  const [year, setYear]   = useState(null)
  const [data, setData]   = useState(null)
  const [txs, setTxs]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const now = new Date()
    setMonth(now.getMonth() + 1)
    setYear(now.getFullYear())
  }, [])

  useEffect(() => {
    if (!month || !year) return
    setLoading(true)
    Promise.all([
      axios.get(`/api/dashboard?month=${month}&year=${year}`),
      axios.get(`/api/transactions?month=${month}&year=${year}&limit=1000`),
    ]).then(([d, t]) => { setData(d.data); setTxs(t.data.transactions) }).finally(() => setLoading(false))
  }, [month, year])

  function exportPDF() {
    const doc = new jsPDF()
    doc.setFontSize(18); doc.setTextColor(59, 130, 246)
    doc.text('FinTrack - Laporan Keuangan', 20, 22)
    doc.setFontSize(11); doc.setTextColor(100, 116, 139)
    doc.text(`Periode: ${getMonthName(month)} ${year}`, 20, 32)
    doc.setDrawColor(26, 37, 64); doc.line(20, 36, 190, 36)
    doc.setFontSize(12); doc.setTextColor(240, 244, 255)
    doc.text(`Pemasukan : ${formatRupiah(data?.totalIncome || 0)}`, 20, 46)
    doc.text(`Pengeluaran: ${formatRupiah(data?.totalExpense || 0)}`, 20, 56)
    doc.text(`Selisih   : ${formatRupiah(data?.balance || 0)}`, 20, 66)
    doc.line(20, 70, 190, 70)
    doc.setFontSize(10); doc.setTextColor(139, 159, 197)
    doc.text('Tanggal', 20, 80); doc.text('Kategori', 55, 80); doc.text('Deskripsi', 100, 80); doc.text('Jumlah', 165, 80)
    let y = 88
    txs.slice(0, 45).forEach(tx => {
      doc.setTextColor(tx.type === 'income' ? 16 : 244, tx.type === 'income' ? 185 : 63, tx.type === 'income' ? 129 : 94)
      doc.text(new Date(tx.date).toLocaleDateString('id-ID'), 20, y)
      doc.setTextColor(200, 210, 230)
      doc.text((tx.category?.name || '').slice(0,16), 55, y)
      doc.text((tx.description || '-').slice(0,22), 100, y)
      doc.text(`${tx.type === 'income' ? '+' : '-'}${formatRupiah(tx.amount)}`, 155, y)
      y += 7
      if (y > 275) { doc.addPage(); y = 20 }
    })
    doc.save(`fintrack-${month}-${year}.pdf`)
  }

  function exportExcel() {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Laporan Keuangan FinTrack'],
      [`Periode: ${getMonthName(month)} ${year}`],
      [],
      ['Pemasukan', formatRupiah(data?.totalIncome || 0)],
      ['Pengeluaran', formatRupiah(data?.totalExpense || 0)],
      ['Selisih', formatRupiah(data?.balance || 0)],
      [],
      ['Tanggal','Deskripsi','Kategori','Tipe','Jumlah (Rp)'],
      ...txs.map(tx => [
        new Date(tx.date).toLocaleDateString('id-ID'),
        tx.description || '-',
        tx.category?.name,
        tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        tx.amount,
      ])
    ])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan')
    XLSX.writeFile(wb, `fintrack-${month}-${year}.xlsx`)
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years  = [2023,2024,2025,2026,2027]

  if (!month || !year) return <LoadingSpinner fullPage />

  const sel = { padding: '8px 10px', borderRadius: 10, fontSize: 13, background: '#0F1623', border: '1px solid #1A2540', color: '#F0F4FF', outline: 'none', cursor: 'pointer' }

  const statCards = [
    { l: 'Pemasukan',   v: data?.totalIncome,   c: '#10B981', Icon: IconIncome  },
    { l: 'Pengeluaran', v: data?.totalExpense,  c: '#F43F5E', Icon: IconExpense },
    { l: 'Selisih',     v: data?.balance,       c: data?.balance >= 0 ? '#10B981' : '#F43F5E', Icon: IconScale },
    { l: 'Transaksi',   v: txs.length,          c: '#3B82F6', Icon: IconList, isNum: true },
  ]

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Laporan Keuangan</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>Analisis {getMonthName(month)} {year}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={sel}>{months.map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}</select>
          <select value={year}  onChange={e => setYear(parseInt(e.target.value))}  style={sel}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
          <button onClick={exportPDF} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#F43F5E'} onMouseLeave={e => e.currentTarget.style.borderColor = '#1A2540'}>
            <IconPDF /> Export PDF
          </button>
          <button onClick={exportExcel} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#10B981'} onMouseLeave={e => e.currentTarget.style.borderColor = '#1A2540'}>
            <IconExcel /> Export Excel
          </button>
        </div>
      </div>

      {loading ? <LoadingSpinner fullPage /> : (
        <>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }} className="rep-stats">
            {statCards.map(s => (
              <div key={s.l} style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 14, padding: '16px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <p style={{ fontSize: 11, color: '#4B5A7A', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{s.l}</p>
                  <div style={{ color: s.c }}><s.Icon /></div>
                </div>
                <p style={{ fontSize: 20, fontWeight: 700, color: s.c }}>{s.isNum ? s.v : formatRupiah(s.v)}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, marginBottom: 16 }} className="rep-charts">
            <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Pemasukan vs Pengeluaran Harian</p>
              <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 16 }}>{getMonthName(month)} {year}</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.dailyData} margin={{ left: -20, right: 5, top: 5, bottom: 0 }} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A2540" vertical={false} />
                  <XAxis dataKey="day" stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} />
                  <YAxis stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? '0' : `${(v/1e6).toFixed(1)}M`} />
                  <Tooltip {...TT} formatter={v => [formatRupiah(v)]} />
                  <Bar dataKey="income"  fill="#10B981" radius={[3,3,0,0]} name="Pemasukan"   maxBarSize={16} />
                  <Bar dataKey="expense" fill="#F43F5E" radius={[3,3,0,0]} name="Pengeluaran" maxBarSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Distribusi</p>
              <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 12 }}>Pengeluaran per kategori</p>
              {data.categoryData?.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={data.categoryData} cx="50%" cy="50%" outerRadius={60} dataKey="amount" paddingAngle={3} strokeWidth={0}>
                        {data.categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip {...TT} formatter={v => [formatRupiah(v)]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {data.categoryData.slice(0,5).map((c,i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span style={{ fontSize: 11, color: '#8B9FC5' }}>{c.name}</span>
                        </div>
                        <span style={{ fontSize: 11, color: '#F0F4FF', fontWeight: 600 }}>{formatRupiah(c.amount)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : <p style={{ textAlign: 'center', paddingTop: 40, color: '#2A3755', fontSize: 13 }}>Tidak ada data</p>}
            </div>
          </div>

          {/* Trend */}
          <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px', marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Tren 6 Bulan Terakhir</p>
            <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 16 }}>Perbandingan pemasukan dan pengeluaran</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data.monthlyTrend} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A2540" vertical={false} />
                <XAxis dataKey="month" stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} />
                <YAxis stroke="#2A3755" tick={{ fontSize: 10, fill: '#4B5A7A' }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? '0' : `${(v/1e6).toFixed(0)}M`} />
                <Tooltip {...TT} formatter={v => [formatRupiah(v)]} />
                <Line type="monotone" dataKey="income"  stroke="#10B981" strokeWidth={2} dot={{ r: 3, fill: '#10B981' }} activeDot={{ r: 5 }} name="Pemasukan" />
                <Line type="monotone" dataKey="expense" stroke="#F43F5E" strokeWidth={2} dot={{ r: 3, fill: '#F43F5E' }} activeDot={{ r: 5 }} name="Pengeluaran" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #1A2540', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF' }}>Daftar Transaksi</p>
              <span style={{ fontSize: 12, color: '#4B5A7A' }}>{txs.length} transaksi</span>
            </div>
            <div style={{ overflowX: 'auto', maxHeight: 360, overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#0F1623', zIndex: 1 }}>
                  <tr style={{ borderBottom: '1px solid #1A2540' }}>
                    {['Tanggal','Deskripsi','Kategori','Tipe','Jumlah'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4B5A7A', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {txs.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px 0', color: '#2A3755', fontSize: 13 }}>Tidak ada transaksi pada periode ini</td></tr>
                  ) : txs.map((tx, i) => (
                    <tr key={tx.id} style={{ borderBottom: i < txs.length-1 ? '1px solid #1A2540' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#080D14'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#4B5A7A', whiteSpace: 'nowrap' }}>{new Date(tx.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td style={{ padding: '10px 16px', fontSize: 13, color: '#F0F4FF' }}>{tx.description || '-'}</td>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#8B9FC5' }}>{tx.category?.name}</td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 99, background: tx.type === 'income' ? '#10B98115' : '#F43F5E15', color: tx.type === 'income' ? '#10B981' : '#F43F5E' }}>
                          {tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 16px', fontWeight: 600, fontSize: 13, color: tx.type === 'income' ? '#10B981' : '#F43F5E', whiteSpace: 'nowrap' }}>
                        {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
