'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { formatRupiah, formatDateShort, getMonthName } from '@/lib/format'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const EMPTY = { amount: '', type: 'expense', description: '', date: new Date().toISOString().slice(0,10), categoryId: '' }

function FieldRow({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

function StyledInput({ ...props }) {
  return (
    <input {...props} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
      onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }} />
  )
}

function StyledSelect({ children, ...props }) {
  return (
    <select {...props} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}>
      {children}
    </select>
  )
}

function IconSearch() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
}
function IconEmpty() {
  return <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>
}

export default function TransactionsPage() {
  const [txs, setTxs]           = useState([])
  const [cats, setCats]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [total, setTotal]       = useState(0)
  const [page, setPage]         = useState(1)
  const [search, setSearch]     = useState('')
  const [filterType, setFilterType]   = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [filterYear, setFilterYear]   = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTx, setEditTx]     = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const fetchCats = useCallback(() => {
    axios.get('/api/categories').then(r => setCats(r.data))
  }, [])

  const fetchTxs = useCallback(() => {
    setLoading(true)
    const p = new URLSearchParams({ page, limit: 20 })
    if (search)      p.set('search', search)
    if (filterType)  p.set('type', filterType)
    if (filterMonth) p.set('month', filterMonth)
    if (filterYear)  p.set('year', filterYear)
    axios.get(`/api/transactions?${p}`)
      .then(r => { setTxs(r.data.transactions); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }, [page, search, filterType, filterMonth, filterYear])

  useEffect(() => { fetchCats() }, [fetchCats])
  useEffect(() => { fetchTxs() }, [fetchTxs])

  function openAdd() { setEditTx(null); setForm(EMPTY); setError(''); setModalOpen(true) }
  function openEdit(tx) {
    setEditTx(tx)
    setForm({ amount: tx.amount, type: tx.type, description: tx.description || '', date: new Date(tx.date).toISOString().slice(0,10), categoryId: tx.categoryId })
    setError(''); setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.categoryId) { setError('Pilih kategori'); return }
    setSaving(true); setError('')
    try {
      editTx ? await axios.put(`/api/transactions/${editTx.id}`, form) : await axios.post('/api/transactions', form)
      setModalOpen(false); fetchTxs()
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus transaksi ini?')) return
    await axios.delete(`/api/transactions/${id}`); fetchTxs()
  }

  const filteredCats = cats.filter(c => !form.type || c.type === form.type)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years  = [2023,2024,2025,2026,2027]
  const totalPages = Math.ceil(total / 20)
  const hasFilter  = search || filterType || filterMonth || filterYear

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Transaksi</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>{total} transaksi ditemukan</p>
        </div>
        <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', boxShadow: '0 4px 14px rgba(59,130,246,0.3)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Transaksi
        </button>
      </div>

      {/* Filters */}
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 14, padding: '14px 16px', marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 180px' }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#4B5A7A', display: 'flex' }}>
            <IconSearch />
          </span>
          <input type="text" value={search} placeholder="Cari deskripsi..."
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = '#3B82F6'}
            onBlur={e =>  e.target.style.borderColor = '#1A2540'}
          />
        </div>
        {[
          { val: filterType,  set: v => { setFilterType(v);  setPage(1) }, opts: [['','Semua Tipe'],['income','Pemasukan'],['expense','Pengeluaran']], w: 130 },
          { val: filterMonth, set: v => { setFilterMonth(v); setPage(1) }, opts: [['','Semua Bulan'],...months.map(m => [m, getMonthName(m)])],        w: 130 },
          { val: filterYear,  set: v => { setFilterYear(v);  setPage(1) }, opts: [['','Semua Tahun'],...years.map(y => [y, y])],                        w: 110 },
        ].map((f, i) => (
          <select key={i} value={f.val} onChange={e => f.set(e.target.value)}
            style={{ padding: '8px 10px', borderRadius: 10, fontSize: 13, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', outline: 'none', cursor: 'pointer', flexShrink: 0, width: f.w }}>
            {f.opts.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
        {hasFilter && (
          <button onClick={() => { setSearch(''); setFilterType(''); setFilterMonth(''); setFilterYear(''); setPage(1) }}
            style={{ padding: '8px 12px', borderRadius: 10, fontSize: 12, background: '#1A2540', border: 'none', color: '#8B9FC5', cursor: 'pointer' }}>
            Reset
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? <LoadingSpinner /> : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1A2540' }}>
                    {['Tanggal','Deskripsi','Kategori','Tipe','Jumlah',''].map((h,i) => (
                      <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4B5A7A', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {txs.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px 0', color: '#2A3755' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, opacity: 0.5 }}><IconEmpty /></div>
                      <p style={{ fontSize: 14 }}>Tidak ada transaksi</p>
                    </td></tr>
                  ) : txs.map((tx, i) => (
                    <tr key={tx.id}
                      style={{ borderBottom: i < txs.length-1 ? '1px solid #1A2540' : 'none', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#080D14'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '12px 16px', fontSize: 12, color: '#4B5A7A', whiteSpace: 'nowrap' }}>{formatDateShort(tx.date)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: '#F0F4FF' }}>{tx.description || '—'}</p>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 26, height: 26, borderRadius: 6, background: (tx.category?.color || '#3B82F6') + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: tx.category?.color || '#3B82F6' }} />
                          </div>
                          <span style={{ fontSize: 12, color: '#8B9FC5' }}>{tx.category?.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <Badge type={tx.type}>{tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</Badge>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: 13, color: tx.type === 'income' ? '#10B981' : '#F43F5E', whiteSpace: 'nowrap' }}>
                        {tx.type === 'income' ? '+' : '−'}{formatRupiah(tx.amount)}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => openEdit(tx)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 500, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#243050'; e.currentTarget.style.color = '#3B82F6' }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#1A2540'; e.currentTarget.style.color = '#8B9FC5' }}>Edit</button>
                          <button onClick={() => handleDelete(tx.id)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 500, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#F43F5E18'; e.currentTarget.style.color = '#F43F5E' }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#1A2540'; e.currentTarget.style.color = '#8B9FC5' }}>Hapus</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid #1A2540' }}>
                <p style={{ fontSize: 12, color: '#4B5A7A' }}>Halaman {page} dari {totalPages} · {total} data</p>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[['← Prev', page === 1, () => setPage(p => p-1)], ['Next →', page === totalPages, () => setPage(p => p+1)]].map(([label, dis, fn], i) => (
                    <button key={i} onClick={fn} disabled={dis} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12, border: '1px solid #1A2540', background: 'transparent', color: dis ? '#2A3755' : '#8B9FC5', cursor: dis ? 'not-allowed' : 'pointer' }}>{label}</button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTx ? 'Edit Transaksi' : 'Tambah Transaksi'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#F43F5E' }}>{error}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FieldRow label="Tipe">
              <StyledSelect value={form.type} onChange={e => setForm({ ...form, type: e.target.value, categoryId: '' })}>
                <option value="expense">Pengeluaran</option>
                <option value="income">Pemasukan</option>
              </StyledSelect>
            </FieldRow>
            <FieldRow label="Tanggal">
              <StyledInput type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required style={{ colorScheme: 'dark' }} />
            </FieldRow>
          </div>
          <FieldRow label="Jumlah (Rp)">
            <StyledInput type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required min="1" placeholder="0" />
          </FieldRow>
          <FieldRow label="Kategori">
            <StyledSelect value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Pilih kategori</option>
              {filteredCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </StyledSelect>
          </FieldRow>
          <FieldRow label="Deskripsi (opsional)">
            <StyledInput type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Contoh: Makan siang" />
          </FieldRow>
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Batal</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
