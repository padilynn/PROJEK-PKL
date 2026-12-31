'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Modal from '@/components/ui/Modal'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

// SVG icon set untuk kategori — setiap item: { id, label, svg }
const CAT_ICONS = [
  { id: 'salary',    label: 'Gaji',       svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-4 0v2M12 12v3M9 12h6"/></svg> },
  { id: 'briefcase', label: 'Kerja',      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-4 0v2"/><line x1="8" y1="21" x2="8" y2="7"/><line x1="16" y1="21" x2="16" y2="7"/></svg> },
  { id: 'trending',  label: 'Investasi',  svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></svg> },
  { id: 'gift',      label: 'Bonus',      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,12 20,22 4,22 4,12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z"/></svg> },
  { id: 'home',      label: 'Rumah',      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg> },
  { id: 'utensils',  label: 'Makan',      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2"/><line x1="7" y1="2" x2="7" y2="11"/><path d="M21 15V2a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg> },
  { id: 'car',       label: 'Transport',  svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v9a2 2 0 01-2 2h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg> },
  { id: 'shopping',  label: 'Belanja',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> },
  { id: 'file',      label: 'Tagihan',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg> },
  { id: 'film',      label: 'Hiburan',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg> },
  { id: 'heart',     label: 'Kesehatan',  svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg> },
  { id: 'book',      label: 'Pendidikan', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg> },
  { id: 'zap',       label: 'Listrik',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></svg> },
  { id: 'wifi',      label: 'Internet',   svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg> },
  { id: 'phone',     label: 'Telepon',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.18 1.2 2 2 0 012.18 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8c1.08 1.86 2.44 3.54 4.09 4.09l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg> },
  { id: 'coffee',    label: 'Kafe',       svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg> },
  { id: 'activity',  label: 'Olahraga',   svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg> },
  { id: 'globe',     label: 'Travel',     svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg> },
  { id: 'tool',      label: 'Perawatan',  svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg> },
  { id: 'dollar',    label: 'Lainnya',    svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg> },
]

const COLORS = ['#10B981','#3B82F6','#F43F5E','#F59E0B','#8B5CF6','#EC4899','#14B8A6','#F97316','#64748B','#06B6D4','#A78BFA','#FB7185']
const EMPTY  = { name: '', type: 'expense', icon: 'dollar', color: '#3B82F6' }

function Inp({ ...p }) {
  return (
    <input {...p} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
      onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }} />
  )
}

// Render icon dari id
function CatIcon({ iconId, color, size = 16 }) {
  const found = CAT_ICONS.find(i => i.id === iconId)
  if (!found) return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>
  return <span style={{ color: color || 'currentColor', display: 'flex', alignItems: 'center' }}>{found.svg}</span>
}

export default function CategoriesPage() {
  const [cats, setCats]       = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editCat, setEditCat] = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  const fetchCats = useCallback(() => {
    setLoading(true)
    axios.get('/api/categories').then(r => setCats(r.data)).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchCats() }, [fetchCats])

  function openAdd()   { setEditCat(null); setForm(EMPTY); setError(''); setModalOpen(true) }
  function openEdit(c) { setEditCat(c); setForm({ name: c.name, type: c.type, icon: c.icon || 'dollar', color: c.color || '#3B82F6' }); setError(''); setModalOpen(true) }

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true); setError('')
    try {
      editCat ? await axios.put(`/api/categories/${editCat.id}`, form) : await axios.post('/api/categories', form)
      setModalOpen(false); fetchCats()
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus kategori ini?')) return
    try {
      await axios.delete(`/api/categories/${id}`)
      fetchCats()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kategori')
    }
  }

  const income  = cats.filter(c => c.type === 'income')
  const expense = cats.filter(c => c.type === 'expense')

  function CatGroup({ title, items, accent }) {
    return (
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1A2540', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: accent }} />
          <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF' }}>{title}</p>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: accent + '18', color: accent }}>{items.length}</span>
        </div>
        <div style={{ padding: 8 }}>
          {items.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '24px 0', fontSize: 13, color: '#2A3755' }}>Tidak ada kategori</p>
          ) : items.map(c => (
            <div key={c.id}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#080D14'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: (c.color || accent) + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CatIcon iconId={c.icon} color={c.color || accent} />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#F0F4FF' }}>{c.name}</p>
                  <p style={{ fontSize: 11, color: '#4B5A7A' }}>{c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => openEdit(c)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5', transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#3B82F6'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Edit</button>
                <button onClick={() => handleDelete(c.id)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, border: 'none', cursor: 'pointer', background: '#1A2540', color: '#8B9FC5', transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#F43F5E'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Hapus</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Kategori</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>{cats.length} kategori tersedia</p>
        </div>
        <button onClick={openAdd} style={{ padding: '10px 18px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', boxShadow: '0 4px 14px rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Kategori
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="cat-grid">
          <CatGroup title="Pemasukan"  items={income}  accent="#10B981" />
          <CatGroup title="Pengeluaran" items={expense} accent="#F43F5E" />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCat ? 'Edit Kategori' : 'Tambah Kategori'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#F43F5E' }}>{error}</div>}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>Nama Kategori</label>
            <Inp type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Contoh: Makanan" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>Tipe</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['expense','Pengeluaran','#F43F5E'],['income','Pemasukan','#10B981']].map(([val,lbl,clr]) => (
                <button key={val} type="button" onClick={() => setForm({ ...form, type: val })}
                  style={{ flex: 1, padding: '10px', borderRadius: 10, border: `1px solid ${form.type === val ? clr : '#1A2540'}`, cursor: 'pointer', fontSize: 13, fontWeight: 500, background: form.type === val ? clr + '18' : 'transparent', color: form.type === val ? clr : '#4B5A7A', transition: 'all 0.15s' }}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 8 }}>Icon</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6 }}>
              {CAT_ICONS.map(ic => (
                <button key={ic.id} type="button" onClick={() => setForm({ ...form, icon: ic.id })}
                  title={ic.label}
                  style={{
                    height: 44, borderRadius: 10, border: `2px solid ${form.icon === ic.id ? form.color : 'transparent'}`,
                    background: form.icon === ic.id ? form.color + '18' : '#1A2540',
                    cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, transition: 'all 0.1s',
                    color: form.icon === ic.id ? form.color : '#4B5A7A',
                  }}>
                  {ic.svg}
                  <span style={{ fontSize: 9, lineHeight: 1 }}>{ic.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 8 }}>Warna</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map(cl => (
                <button key={cl} type="button" onClick={() => setForm({ ...form, color: cl })}
                  style={{ width: 28, height: 28, borderRadius: '50%', background: cl, border: `3px solid ${form.color === cl ? '#fff' : 'transparent'}`, cursor: 'pointer', boxShadow: form.color === cl ? `0 0 0 1px ${cl}` : 'none', transition: 'all 0.15s', flexShrink: 0 }} />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div style={{ background: '#080D14', borderRadius: 10, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: form.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <CatIcon iconId={form.icon} color={form.color} />
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: '#F0F4FF' }}>{form.name || 'Nama kategori'}</p>
              <p style={{ fontSize: 11, color: '#4B5A7A' }}>{form.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 13, cursor: 'pointer' }}>Batal</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
