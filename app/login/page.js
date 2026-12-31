'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await axios.post('/api/auth/login', form)
      router.push('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#080D14', overflow: 'hidden' }}>

      {/* ── Kiri: ilustrasi ── */}
      <div style={{ flex: '0 0 38%', display: 'none', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(145deg, #0A1628 0%, #0F1E3A 50%, #080D14 100%)',
      }} className="auth-left">
        {/* Grid lines */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

        {/* Glow orbs */}
        <div style={{ position: 'absolute', top: '20%', left: '20%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 65%)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '25%', right: '15%', width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 65%)', filter: 'blur(32px)' }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 1, padding: '48px 56px', display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#3B82F6,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(59,130,246,0.4)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.3px' }}>FinTrack</span>
          </div>

          {/* Center illustration */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
            {/* Floating cards */}
            <div style={{ position: 'relative', width: 280, height: 280 }}>
              {/* Card utama */}
              <div style={{ position: 'absolute', top: 20, left: 20, right: 20, background: 'linear-gradient(135deg, #1A2540, #0F1623)', border: '1px solid #243050', borderRadius: 20, padding: '20px 24px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <div>
                    <p style={{ fontSize: 11, color: '#4B5A7A', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Total Saldo</p>
                    <p style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.5px', marginTop: 4 }}>Rp 24,5 jt</p>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[['#10B981','Pemasukan','↑ 12%'],['#F43F5E','Pengeluaran','↓ 5%']].map(([c,l,t]) => (
                    <div key={l} style={{ flex: 1, background: c + '12', borderRadius: 10, padding: '10px 12px' }}>
                      <p style={{ fontSize: 10, color: '#4B5A7A', marginBottom: 2 }}>{l}</p>
                      <p style={{ fontSize: 13, fontWeight: 600, color: c }}>{t}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Mini bar chart */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#0F1623', border: '1px solid #1A2540', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'flex-end', gap: 6, height: 72 }}>
                {[40,65,45,80,55,70,90,60,75,85,50,95].map((h, i) => (
                  <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 4, background: i % 2 === 0 ? 'rgba(59,130,246,0.6)' : 'rgba(99,102,241,0.4)', transition: 'height 0.3s' }} />
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.4px', marginBottom: 10 }}>Kelola Keuangan Lebih Cerdas</h2>
              <p style={{ fontSize: 14, color: '#4B5A7A', lineHeight: 1.7, maxWidth: 280 }}>Pantau pengeluaran, buat anggaran, dan capai target tabungan Anda.</p>
            </div>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: 16 }}>
              {[['10K+','Pengguna'],['99%','Uptime'],['Bank-Level','Keamanan']].map(([v,l]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#3B82F6' }}>{v}</p>
                  <p style={{ fontSize: 11, color: '#2A3755', marginTop: 2 }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Kanan: form ── */}
      <div style={{ flex: '0 0 62%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', margin: '0 auto' }} className="auth-right">
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 40 }} className="auth-mobile-logo">
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#3B82F6,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(59,130,246,0.4)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.3px' }}>FinTrack</span>
          </div>

          {/* Heading */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.6px', marginBottom: 8 }}>Selamat Datang</h1>
            <p style={{ fontSize: 14, color: '#4B5A7A', lineHeight: 1.6 }}>Masuk ke akun Anda untuk melanjutkan</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 12, padding: '12px 14px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F43F5E" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <p style={{ fontSize: 13, color: '#F43F5E' }}>{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 8, letterSpacing: '0.02em' }}>EMAIL</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </span>
                <input type="email" required value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="nama@email.com"
                  style={{ width: '100%', padding: '13px 14px 13px 42px', borderRadius: 12, background: '#0C1424', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
                  onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)'; e.target.previousSibling.style.color = '#3B82F6' }}
                  onBlur={e =>  { e.target.style.borderColor = '#1A2540'; e.target.style.boxShadow = 'none'; e.target.previousSibling.style.color = '#2A3755' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8B9FC5', marginBottom: 8, letterSpacing: '0.02em' }}>PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#2A3755', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                </span>
                <input type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Masukkan password"
                  style={{ width: '100%', padding: '13px 44px 13px 42px', borderRadius: 12, background: '#0C1424', border: '1px solid #1A2540', color: '#F0F4FF', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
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
            </div>

            <button type="submit" disabled={loading}
              style={{ marginTop: 8, width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: loading ? '#1E3A8A' : 'linear-gradient(135deg,#3B82F6,#2563EB)', color: '#fff', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 4px 20px rgba(59,130,246,0.4)', transition: 'all 0.2s', letterSpacing: '-0.1px' }}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                  Memproses...
                </span>
              ) : 'Masuk ke Akun'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#1A2540' }} />
            <span style={{ fontSize: 12, color: '#2A3755' }}>atau</span>
            <div style={{ flex: 1, height: 1, background: '#1A2540' }} />
          </div>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#4B5A7A' }}>
            Belum punya akun?{' '}
            <Link href="/register" style={{ color: '#3B82F6', fontWeight: 600, textDecoration: 'none' }}>
              Daftar gratis
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 900px) {
          .auth-left   { display: flex !important; }
          .auth-right  { margin: 0 !important; }
          .auth-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  )
}
