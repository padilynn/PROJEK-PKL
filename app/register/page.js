'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPass, setShowPass]       = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault(); setError('')
    if (form.password !== form.confirm) { setError('Konfirmasi password tidak cocok'); return }
    if (form.password.length < 6)       { setError('Password minimal 6 karakter'); return }
    setLoading(true)
    try {
      await axios.post('/api/auth/register', { name: form.name, email: form.email, password: form.password })
      router.push('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal')
    } finally { setLoading(false) }
  }

  const strength = (() => {
    const p = form.password
    if (!p) return 0
    let s = 0
    if (p.length >= 6)  s++
    if (p.length >= 10) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  })()
  const strengthLabel = ['','Lemah','Lemah','Cukup','Kuat','Sangat Kuat'][strength]
  const strengthColor = ['','#F43F5E','#F97316','#F59E0B','#10B981','#10B981'][strength]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#080D14', overflow: 'hidden' }}>

      {/* ── Kiri: ilustrasi ── */}
      <div style={{ flex: '0 0 38%', display: 'none', position: 'relative', overflow: 'hidden', background: 'linear-gradient(145deg, #0A1628 0%, #0F1E3A 50%, #080D14 100%)' }} className="auth-left">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <div style={{ position: 'absolute', top: '15%', right: '20%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 65%)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '20%', left: '15%', width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 65%)', filter: 'blur(32px)' }} />

        <div style={{ position: 'relative', zIndex: 1, padding: '48px 56px', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#3B82F6,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(59,130,246,0.4)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.3px' }}>FinTrack</span>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
            {/* Feature list */}
            <div style={{ width: '100%', maxWidth: 300 }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 8 }}>Mulai Perjalanan<br/>Finansial Anda</h2>
              <p style={{ fontSize: 14, color: '#4B5A7A', marginBottom: 32, lineHeight: 1.7 }}>Bergabung dengan ribuan pengguna yang sudah mengelola keuangan lebih cerdas.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  ['#3B82F6', 'Lacak Transaksi', 'Catat pemasukan & pengeluaran harian'],
                  ['#10B981', 'Buat Anggaran',   'Tetapkan batas belanja per kategori'],
                  ['#8B5CF6', 'Target Tabungan', 'Rencanakan dan capai tujuan finansial'],
                  ['#F59E0B', 'Laporan Detail',  'Analisis keuangan dengan grafik lengkap'],
                ].map(([c, t, d]) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: c + '18', border: '1px solid ' + c + '30', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#F0F4FF', marginBottom: 2 }}>{t}</p>
                      <p style={{ fontSize: 12, color: '#4B5A7A', lineHeight: 1.5 }}>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial */}
            <div style={{ width: '100%', maxWidth: 300, background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '16px 20px' }}>
              <p style={{ fontSize: 13, color: '#8B9FC5', lineHeight: 1.6, marginBottom: 12 }}>"FinTrack membantu saya menghemat 30% pengeluaran bulanan hanya dalam 2 bulan."</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>A</div>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#F0F4FF' }}>Andi Pratama</p>
                  <p style={{ fontSize: 11, color: '#2A3755' }}>Pengguna FinTrack</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Kanan: form ── */}
      <div style={{ flex: '0 0 62%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', margin: '0 auto', overflowY: 'auto' }} className="auth-right">
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 36 }} className="auth-mobile-logo">
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#3B82F6,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(59,130,246,0.4)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.3px' }}>FinTrack</span>
          </div>

          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.5px', marginBottom: 8 }}>Buat Akun Baru</h1>
            <p style={{ fontSize: 14, color: '#4B5A7A' }}>Gratis selamanya. Tidak perlu kartu kredit.</p>
          </div>

          {error && (
            <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F43F5E" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <p style={{ fontSize: 13, color: '#F43F5E' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Nama */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 7, letterSpacing: '0.02em' }}>NAMA LENGKAP</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </span>
                <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap Anda"
                  style={{ width: '100%', padding: '12px 14px 12px 42px', borderRadius: 12, background: '#0C1424', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
                  onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)' }}
                  onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 7, letterSpacing: '0.02em' }}>EMAIL</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </span>
                <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="nama@email.com"
                  style={{ width: '100%', padding: '12px 14px 12px 42px', borderRadius: 12, background: '#0C1424', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
                  onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)' }}
                  onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 7, letterSpacing: '0.02em' }}>PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                </span>
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 karakter"
                  style={{ width: '100%', padding: '12px 44px 12px 42px', borderRadius: 12, background: '#0C1424', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
                  onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)' }}
                  onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none' }}
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#2A3755', display: 'flex', padding: 4 }}>
                  {showPass
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {/* Password strength */}
              {form.password.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1,2,3,4,5].map(i => (
                      <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: i <= strength ? strengthColor : '#1A2540', transition: 'background 0.2s' }} />
                    ))}
                  </div>
                  <p style={{ fontSize: 11, color: strengthColor }}>{strengthLabel}</p>
                </div>
              )}
            </div>

            {/* Konfirmasi */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 7, letterSpacing: '0.02em' }}>KONFIRMASI PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                </span>
                <input type={showConfirm ? 'text' : 'password'} required value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Ulangi password"
                  style={{ width: '100%', padding: '12px 44px 12px 42px', borderRadius: 12, background: '#0C1424', border: `1px solid ${form.confirm && form.confirm !== form.password ? '#F43F5E40' : '#1A2540'}`, color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
                  onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)' }}
                  onBlur={e =>  { e.target.style.borderColor = form.confirm && form.confirm !== form.password ? '#F43F5E40' : '#1A2540'; e.target.style.boxShadow = 'none' }}
                />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#2A3755', display: 'flex', padding: 4 }}>
                  {showConfirm
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {form.confirm && form.password && form.confirm === form.password && (
                <p style={{ fontSize: 11, color: '#10B981', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>
                  Password cocok
                </p>
              )}
            </div>

            <button type="submit" disabled={loading}
              style={{ marginTop: 6, width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: loading ? '#1E3A8A' : 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 4px 20px rgba(59,130,246,0.4)', transition: 'all 0.2s', letterSpacing: '-0.1px' }}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                  Membuat akun...
                </span>
              ) : 'Buat Akun Sekarang'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#1A2540' }} />
            <span style={{ fontSize: 12, color: '#2A3755' }}>atau</span>
            <div style={{ flex: 1, height: 1, background: '#1A2540' }} />
          </div>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#4B5A7A' }}>
            Sudah punya akun?{' '}
            <Link href="/login" style={{ color: '#3B82F6', fontWeight: 600, textDecoration: 'none' }}>Masuk sekarang</Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 900px) {
          .auth-left        { display: flex !important; }
          .auth-right       { margin: 0 !important; }
          .auth-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  )
}
