'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { formatRupiah, getMonthName } from '@/lib/format'
import Modal from '@/components/ui/Modal'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import CatIcon from '@/components/ui/CatIcon'

export default function BudgetsPage() {
  const [month, setMonth] = useState(null)
  const [year, setYear]   = useState(null)
  const [budgets, setBudgets]   = useState([])
  const [cats, setCats]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editBudget, setEditBudget] = useState(null)
  const [form, setForm] = useState({ amount: '', categoryId: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => {
    const now = new Date()
    setMonth(now.getMonth() + 1)
    setYear(now.getFullYear())
  }, [])

  const fetchBudgets = useCallback(() => {
    if (!month || !year) return
    setLoading(true)
    axios.get(`/api/budgets?month=${month}&year=${year}`).then(r => setBudgets(r.data)).finally(() => setLoading(false))
  }, [month, year])

  useEffect(() => { fetchBudgets() }, [fetchBudgets])
  useEffect(() => { axios.get('/api/categories?type=expense').then(r => setCats(r.data)) }, [])

  function openAdd() { setEditBudget(null); setForm({ amount: '', categoryId: '' }); setError(''); setModalOpen(true) }
  function openEdit(b) { setEditBudget(b); setForm({ amount: b.amount, categoryId: b.categoryId }); setError(''); setModalOpen(true) }

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true); setError('')
    try {
      editBudget ? await axios.put(`/api/budgets/${editBudget.id}`, { amount: form.amount })
                 : await axios.post('/api/budgets', { ...form, month, year })
      setModalOpen(false); fetchBudgets()
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus anggaran ini?')) return
    await axios.delete(`/api/budgets/${id}`); fetchBudgets()
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years  = [2023,2024,2025,2026,2027]
  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0)
  const totalSpent  = budgets.reduce((s, b) => s + b.spent, 0)
  const overBudget  = budgets.filter(b => b.spent > b.amount).length

  if (!month || !year) return <LoadingSpinner fullPage />

  const sel = { padding: '8px 10px', borderRadius: 10, fontSize: 13, background: '#0F1623', border: '1px solid #1A2540', color: '#F0F4FF', outline: 'none', cursor: 'pointer' }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Anggaran Bulanan</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>Pantau batas pengeluaran per kategori</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={sel}>{months.map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}</select>
          <select value={year}  onChange={e => setYear(parseInt(e.target.value))}  style={sel}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
          <button onClick={openAdd} style={{ padding: '8px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', boxShadow: '0 4px 14px rgba(59,130,246,0.3)' }}>+ Tambah</button>
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Anggaran', val: totalBudget, color: '#3B82F6' },
          { label: 'Total Terpakai', val: totalSpent,  color: totalSpent > totalBudget ? '#F43F5E' : '#F59E0B' },
          { label: 'Sisa Anggaran',  val: totalBudget - totalSpent, color: totalBudget - totalSpent >= 0 ? '#10B981' : '#F43F5E' },
        ].map(s => (
          <div key={s.label} style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 14, padding: '16px 18px' }}>
            <p style={{ fontSize: 11, color: '#4B5A7A', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{s.label}</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{formatRupiah(s.val)}</p>
            {s.label === 'Total Anggaran' && <p style={{ fontSize: 11, color: '#2A3755', marginTop: 2 }}>{budgets.length} kategori</p>}
            {s.label === 'Total Terpakai' && overBudget > 0 && <p style={{ fontSize: 11, color: '#F43F5E', marginTop: 2 }}>{overBudget} melebihi batas</p>}
          </div>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : budgets.length === 0 ? (
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '64px 24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2A3755" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#F0F4FF', marginBottom: 6 }}>Belum ada anggaran</p>
          <p style={{ fontSize: 13, color: '#4B5A7A', marginBottom: 20 }}>Tambah anggaran untuk {getMonthName(month)} {year}</p>
          <button onClick={openAdd} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff' }}>+ Tambah Anggaran</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
          {budgets.map(b => {
            const pct = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0
            const over = b.spent > b.amount
            const barColor = over ? '#F43F5E' : pct > 80 ? '#F59E0B' : '#10B981'
            return (
              <div key={b.id} style={{ background: '#0F1623', border: `1px solid ${over ? '#F43F5E30' : '#1A2540'}`, borderRadius: 16, padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: (b.category?.color || '#F43F5E') + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CatIcon iconId={b.category?.icon} color={b.category?.color || '#F43F5E'} size={18} />
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF' }}>{b.category?.name}</p>
                      <p style={{ fontSize: 11, color: '#4B5A7A' }}>{getMonthName(b.month)} {b.year}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(b)} style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#3B82F6'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Edit</button>
                    <button onClick={() => handleDelete(b.id)} style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#F43F5E'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Hapus</button>
                  </div>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: '#4B5A7A' }}>Terpakai</span>
                    <span style={{ color: over ? '#F43F5E' : '#8B9FC5', fontWeight: 500 }}>{formatRupiah(b.spent)} / {formatRupiah(b.amount)}</span>
                  </div>
                  <div style={{ height: 6, background: '#1A2540', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 99, transition: 'width 0.5s ease' }} />
                  </div>
                </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#4B5A7A' }}>{pct.toFixed(0)}% terpakai</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: over ? '#F43F5E' : '#10B981' }}>
                    {over ? `Lebih ${formatRupiah(b.spent - b.amount)}` : `Sisa ${formatRupiah(b.amount - b.spent)}`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editBudget ? 'Edit Anggaran' : 'Tambah Anggaran'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#F43F5E' }}>{error}</div>}
          {!editBudget && (
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>Kategori</label>
              <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}>
                <option value="">Pilih kategori</option>
                {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>Jumlah Anggaran (Rp)</label>
            <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required min="1" placeholder="0"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
              onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Batal</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
