'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { formatRupiah, formatDateShort } from '@/lib/format'
import Modal from '@/components/ui/Modal'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const EMPTY = { name: '', targetAmount: '', savedAmount: '', deadline: '' }

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

function Inp({ ...p }) {
  return (
    <input {...p} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
      onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
      onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }} />
  )
}

export default function SavingGoalsPage() {
  const [goals, setGoals]     = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [addModal, setAddModal]   = useState(false)
  const [editGoal, setEditGoal]   = useState(null)
  const [addGoal, setAddGoal]     = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [addAmt, setAddAmt] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const fetch = useCallback(() => {
    setLoading(true)
    axios.get('/api/saving-goals').then(r => setGoals(r.data)).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetch() }, [fetch])

  function openAdd() { setEditGoal(null); setForm(EMPTY); setError(''); setModalOpen(true) }
  function openEdit(g) {
    setEditGoal(g)
    setForm({ name: g.name, targetAmount: g.targetAmount, savedAmount: g.savedAmount, deadline: g.deadline ? new Date(g.deadline).toISOString().slice(0,10) : '' })
    setError(''); setModalOpen(true)
  }
  function openAddSaving(g) { setAddGoal(g); setAddAmt(''); setAddModal(true) }

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true); setError('')
    try {
      editGoal ? await axios.put(`/api/saving-goals/${editGoal.id}`, form)
               : await axios.post('/api/saving-goals', form)
      setModalOpen(false); fetch()
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  async function handleAddSaving(e) {
    e.preventDefault()
    if (!addAmt || isNaN(addAmt) || parseFloat(addAmt) <= 0) return
    setSaving(true)
    try {
      await axios.put(`/api/saving-goals/${addGoal.id}`, {
        name: addGoal.name,
        targetAmount: addGoal.targetAmount,
        savedAmount: addGoal.savedAmount + parseFloat(addAmt),
        deadline: addGoal.deadline ? new Date(addGoal.deadline).toISOString().slice(0,10) : '',
      })
      setAddModal(false); fetch()
    } finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus target tabungan ini?')) return
    await axios.delete(`/api/saving-goals/${id}`); fetch()
  }

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0)
  const totalSaved  = goals.reduce((s, g) => s + g.savedAmount, 0)
  const completed   = goals.filter(g => g.savedAmount >= g.targetAmount).length

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Target Tabungan</h1>
          <p style={{ fontSize: 13, color: '#4B5A7A' }}>{goals.length} target · {completed} selesai</p>
        </div>
        <button onClick={openAdd} style={{ padding: '10px 18px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', boxShadow: '0 4px 14px rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>+</span> Tambah Target
        </button>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Target', val: totalTarget, color: '#3B82F6', sub: `${goals.length} tujuan` },
          { label: 'Total Tersimpan', val: totalSaved, color: '#10B981', sub: `${((totalSaved/totalTarget)*100||0).toFixed(0)}% dari target` },
          { label: 'Target Selesai', val: `${completed} / ${goals.length}`, color: '#F59E0B', isText: true, sub: completed > 0 ? 'Terus pertahankan!' : 'Terus semangat!' },
        ].map(s => (
          <div key={s.label} style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 14, padding: '16px 18px' }}>
            <p style={{ fontSize: 11, color: '#4B5A7A', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{s.label}</p>
            <p style={{ fontSize: s.isText ? 24 : 20, fontWeight: 700, color: s.color }}>{s.isText ? s.val : formatRupiah(s.val)}</p>
            <p style={{ fontSize: 11, color: '#2A3755', marginTop: 2 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Goals */}
      {loading ? <LoadingSpinner /> : goals.length === 0 ? (
        <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '64px 24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2A3755" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#F0F4FF', marginBottom: 6 }}>Belum ada target tabungan</p>
          <p style={{ fontSize: 13, color: '#4B5A7A', marginBottom: 20 }}>Buat target untuk mulai menabung</p>
          <button onClick={openAdd} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff' }}>+ Tambah Target</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
          {goals.map(g => {
            const pct  = g.targetAmount > 0 ? Math.min((g.savedAmount / g.targetAmount) * 100, 100) : 0
            const done = g.savedAmount >= g.targetAmount
            const daysLeft = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null
            return (
              <div key={g.id} style={{ background: '#0F1623', border: `1px solid ${done ? '#10B98130' : '#1A2540'}`, borderRadius: 16, padding: '20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Top */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: done ? '#10B98115' : '#3B82F615', display: 'flex', alignItems: 'center', justifyContent: 'center', color: done ? '#10B981' : '#3B82F6' }}>
                        {done
                          ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>
                          : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                        }
                      </div>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: '#F0F4FF', lineHeight: 1.3 }}>{g.name}</p>
                        {g.deadline && (
                          <p style={{ fontSize: 11, color: daysLeft < 30 && !done ? '#F59E0B' : '#4B5A7A' }}>
                            {done ? 'Selesai' : daysLeft < 0 ? 'Melewati deadline' : `${daysLeft} hari lagi`}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {done && (
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99, background: '#10B98115', color: '#10B981', border: '1px solid #10B98130', flexShrink: 0 }}>
                      Selesai
                    </span>
                  )}
                </div>

                {/* Progress */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: '#8B9FC5', fontWeight: 500 }}>{formatRupiah(g.savedAmount)}</span>
                    <span style={{ color: '#4B5A7A' }}>dari {formatRupiah(g.targetAmount)}</span>
                  </div>
                  <div style={{ height: 8, background: '#1A2540', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 99,
                      width: `${pct}%`,
                      background: done ? '#10B981' : `linear-gradient(90deg, #3B82F6, #6366F1)`,
                      transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 4 }}>
                    <span style={{ color: '#4B5A7A' }}>{pct.toFixed(0)}%</span>
                    <span style={{ color: done ? '#10B981' : '#3B82F6', fontWeight: 500 }}>
                      {done ? 'Target tercapai!' : `Kurang ${formatRupiah(g.targetAmount - g.savedAmount)}`}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8 }}>
                  {!done && (
                    <button onClick={() => openAddSaving(g)} style={{ flex: 1, padding: '8px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: 'linear-gradient(135deg,#10B981,#059669)', color: '#fff' }}>
                      + Tambah Dana
                    </button>
                  )}
                  <button onClick={() => openEdit(g)} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 12, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#3B82F6'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Edit</button>
                  <button onClick={() => handleDelete(g.id)} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 12, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#F43F5E'} onMouseLeave={e => e.currentTarget.style.color = '#8B9FC5'}>Hapus</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editGoal ? 'Edit Target' : 'Tambah Target Tabungan'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#F43F5E' }}>{error}</div>}
          <Field label="Nama Target"><Inp type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Contoh: Beli Laptop" /></Field>
          <Field label="Target Jumlah (Rp)"><Inp type="number" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} required min="1" placeholder="0" /></Field>
          <Field label="Sudah Tersimpan (Rp)"><Inp type="number" value={form.savedAmount} onChange={e => setForm({ ...form, savedAmount: e.target.value })} min="0" placeholder="0" /></Field>
          <Field label="Deadline (opsional)"><Inp type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} style={{ colorScheme: 'dark' }} /></Field>
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Batal</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Saving Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title={`Tambah Dana — ${addGoal?.name}`} size="sm">
        <form onSubmit={handleAddSaving} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: '#080D14', borderRadius: 12, padding: '14px', textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 4 }}>Tersimpan saat ini</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: '#3B82F6' }}>{formatRupiah(addGoal?.savedAmount || 0)}</p>
            <p style={{ fontSize: 11, color: '#2A3755', marginTop: 2 }}>dari {formatRupiah(addGoal?.targetAmount || 0)}</p>
          </div>
          <Field label="Jumlah Tambahan (Rp)">
            <Inp type="number" value={addAmt} onChange={e => setAddAmt(e.target.value)} required min="1" placeholder="0" autoFocus />
          </Field>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={() => setAddModal(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid #1A2540', background: 'transparent', color: '#8B9FC5', fontSize: 13, cursor: 'pointer' }}>Batal</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#10B981,#059669)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Simpan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
