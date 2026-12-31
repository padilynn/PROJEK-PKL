'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { formatDate } from '@/lib/format'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

function Field({ label, ...p }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#8B9FC5', marginBottom: 6 }}>{label}</label>
      <input {...p} style={{ width: '100%', padding: '11px 14px', borderRadius: 12, background: '#080D14', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.15s' }}
        onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
        onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }} />
    </div>
  )
}

function IconCalendar()     { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> }
function IconCheck()        { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg> }
function IconWarning()      { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> }
function IconArrowRight()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg> }
function IconTransaction()  { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg> }
function IconBudget()       { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> }
function IconGoal()         { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> }
function IconReport()       { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> }

export default function ProfilePage() {
  const [user, setUser]   = useState(null)
  const [form, setForm]   = useState({ name: '', email: '', currentPassword: '', newPassword: '', confirmPassword: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  useEffect(() => {
    axios.get('/api/auth/me').then(r => {
      setUser(r.data)
      setForm(f => ({ ...f, name: r.data.name, email: r.data.email }))
    }).finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.newPassword && form.newPassword !== form.confirmPassword) { setError('Password baru tidak cocok'); return }
    if (form.newPassword && form.newPassword.length < 6) { setError('Password minimal 6 karakter'); return }
    setSaving(true); setError(''); setSuccess('')
    try {
      const payload = { name: form.name, email: form.email }
      if (form.newPassword) { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword }
      await axios.put('/api/profile', payload)
      setSuccess('Profil berhasil diperbarui')
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }))
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner fullPage />

  const initials = user?.name?.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()

  const quickLinks = [
    { href: '/transactions', label: 'Transaksi', Icon: IconTransaction, desc: 'Kelola transaksi' },
    { href: '/budgets',      label: 'Anggaran',  Icon: IconBudget,      desc: 'Atur batas belanja' },
    { href: '/saving-goals', label: 'Tabungan',  Icon: IconGoal,        desc: 'Target menabung' },
    { href: '/reports',      label: 'Laporan',   Icon: IconReport,      desc: 'Analisis keuangan' },
  ]

  return (
    <div style={{ padding: '28px 32px', maxWidth: 680 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 2 }}>Profil & Pengaturan</h1>
        <p style={{ fontSize: 13, color: '#4B5A7A' }}>Kelola informasi dan keamanan akun Anda</p>
      </div>

      {/* Profile card */}
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '24px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, flexShrink: 0, background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#fff', boxShadow: '0 8px 24px rgba(59,130,246,0.3)' }}>
          {initials}
        </div>
        <div>
          <p style={{ fontSize: 20, fontWeight: 700, color: '#F0F4FF', marginBottom: 2 }}>{user?.name}</p>
          <p style={{ fontSize: 13, color: '#4B5A7A', marginBottom: 6 }}>{user?.email}</p>
          {user?.createdAt && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 99, background: '#1A2540' }}>
              <span style={{ color: '#4B5A7A' }}><IconCalendar /></span>
              <span style={{ fontSize: 11, color: '#4B5A7A' }}>Bergabung {formatDate(user.createdAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Edit form */}
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '24px' }}>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#F0F4FF', marginBottom: 20 }}>Edit Informasi</p>

        {success && (
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, padding: '12px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#10B981', flexShrink: 0 }}><IconCheck /></span>
            <p style={{ fontSize: 13, color: '#10B981' }}>{success}</p>
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, padding: '12px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#F43F5E', flexShrink: 0 }}><IconWarning /></span>
            <p style={{ fontSize: 13, color: '#F43F5E' }}>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="prof-grid">
            <Field label="Nama Lengkap" type="text"  required value={form.name}  onChange={e => setForm({ ...form, name: e.target.value })} />
            <Field label="Email"        type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>

          <div style={{ borderTop: '1px solid #1A2540', paddingTop: 20, marginTop: 4 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#F0F4FF', marginBottom: 4 }}>Ganti Password</p>
            <p style={{ fontSize: 12, color: '#4B5A7A', marginBottom: 16 }}>Kosongkan jika tidak ingin mengganti password</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Password Lama" type="password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} placeholder="Min. 6 karakter" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="prof-grid">
                <Field label="Password Baru"       type="password" value={form.newPassword}     onChange={e => setForm({ ...form, newPassword: e.target.value })}     placeholder="Min. 6 karakter" />
                <Field label="Konfirmasi Password" type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Ulangi password" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} style={{ padding: '13px', borderRadius: 12, border: 'none', background: saving ? '#1E3A8A' : 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : '0 4px 16px rgba(59,130,246,0.3)', marginTop: 4 }}>
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                Menyimpan...
              </span>
            ) : 'Simpan Perubahan'}
          </button>
        </form>
      </div>

      {/* Quick links */}
      <div style={{ background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '20px 24px', marginTop: 16 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#F0F4FF', marginBottom: 14 }}>Navigasi Cepat</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8 }}>
          {quickLinks.map(item => (
            <a key={item.href} href={item.href} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: '#080D14', textDecoration: 'none', border: '1px solid transparent', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#1A2540'; e.currentTarget.style.background = '#0F1623' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = '#080D14' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1A2540', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B9FC5', flexShrink: 0 }}>
                <item.Icon />
              </div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#F0F4FF' }}>{item.label}</p>
                <p style={{ fontSize: 11, color: '#4B5A7A' }}>{item.desc}</p>
              </div>
              <div style={{ marginLeft: 'auto', color: '#2A3755' }}><IconArrowRight /></div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
