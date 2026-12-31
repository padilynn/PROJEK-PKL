'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import axios from 'axios'

const NAV = [
  { href: '/dashboard',    label: 'Dashboard',      Icon: DashIcon   },
  { href: '/transactions', label: 'Transaksi',       Icon: TxIcon     },
  { href: '/categories',   label: 'Kategori',        Icon: TagIcon    },
  { href: '/budgets',      label: 'Anggaran',        Icon: BudgetIcon },
  { href: '/saving-goals', label: 'Target Tabungan', Icon: GoalIcon   },
  { href: '/reports',      label: 'Laporan',         Icon: ReportIcon },
  { href: '/profile',      label: 'Profil',          Icon: ProfileIcon},
]

/* ── Nav Item ───────────────────────────────── */
function NavItem({ item, pathname, onNavigate }) {
  const active = pathname === item.href || pathname.startsWith(item.href + '/')
  const IC = item.Icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 12px', borderRadius: 10, textDecoration: 'none',
        color: active ? '#F0F4FF' : '#4B5A7A',
        background: active ? '#1A2540' : 'transparent',
        transition: 'all 0.15s', position: 'relative',
        borderLeft: active ? '3px solid #3B82F6' : '3px solid transparent',
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#0F1623'; e.currentTarget.style.color = '#8B9FC5' } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4B5A7A' } }}
    >
      <span style={{ color: active ? '#3B82F6' : 'inherit', display: 'flex', flexShrink: 0, lineHeight: 0 }}>
        <IC />
      </span>
      <span style={{ fontSize: 13, fontWeight: active ? 500 : 400, letterSpacing: '-0.1px' }}>{item.label}</span>
    </Link>
  )
}

/* ── Inner content (shared desktop & mobile) ── */
function Inner({ user, pathname, onNavigate, onLogout }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ padding: '22px 16px 18px', borderBottom: '1px solid #1A2540' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg,#3B82F6,#6366F1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59,130,246,0.35)',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#F0F4FF', letterSpacing: '-0.3px', lineHeight: 1.2 }}>FinTrack</p>
            <p style={{ fontSize: 10, color: '#2A3755', letterSpacing: '0.02em' }}>Personal Finance</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        <p style={{ fontSize: 10, fontWeight: 600, color: '#1E2D4A', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 12px 4px' }}>Menu</p>
        {NAV.slice(0, 6).map(item => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />)}
        <p style={{ fontSize: 10, fontWeight: 600, color: '#1E2D4A', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '14px 12px 4px' }}>Akun</p>
        <NavItem item={NAV[6]} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '10px 8px 12px', borderTop: '1px solid #1A2540' }}>
        {user && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9,
            padding: '8px 10px', borderRadius: 10, background: '#080D14',
            marginBottom: 4, overflow: 'hidden',
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8, flexShrink: 0,
              background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: '#fff',
            }}>
              {user.name?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#F0F4FF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
              <p style={{ fontSize: 10, color: '#4B5A7A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 12px', borderRadius: 10, width: '100%',
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: '#4B5A7A', transition: 'all 0.15s', textAlign: 'left',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#1A2540'; e.currentTarget.style.color = '#F43F5E' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4B5A7A' }}
        >
          <LogoutIcon />
          <span style={{ fontSize: 13 }}>Keluar</span>
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({ user }) {
  const pathname = usePathname()
  const router   = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function logout() {
    await axios.post('/api/auth/logout')
    router.push('/login')
  }

  function closeMobile() { setMobileOpen(false) }

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside style={{
        width: 220, flexShrink: 0, height: '100vh', position: 'sticky', top: 0,
        background: '#0F1623', borderRight: '1px solid #1A2540',
      }} className="ft-sidebar">
        <Inner user={user} pathname={pathname} onNavigate={closeMobile} onLogout={logout} />
      </aside>

      {/* ── Mobile top bar ── */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, height: 54,
        background: 'rgba(15,22,35,0.95)', borderBottom: '1px solid #1A2540',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px',
      }} className="ft-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#3B82F6,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#F0F4FF' }}>FinTrack</span>
        </div>
        <button
          onClick={() => setMobileOpen(v => !v)}
          style={{ background: '#1A2540', border: 'none', color: '#8B9FC5', padding: '6px 8px', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 30 }}
          onClick={closeMobile}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(8,13,20,0.7)' }} />
          <aside
            style={{
              position: 'absolute', left: 0, top: 0, bottom: 0, width: 240,
              background: '#0F1623', borderRight: '1px solid #1A2540',
              animation: 'slideRight 0.25s ease',
            }}
            onClick={e => e.stopPropagation()}
          >
            <Inner user={user} pathname={pathname} onNavigate={closeMobile} onLogout={logout} />
          </aside>
        </div>
      )}

      <style>{`
        .ft-sidebar { display: flex !important; flex-direction: column; }
        .ft-topbar  { display: none !important; }
        @media (max-width: 1023px) {
          .ft-sidebar { display: none !important; }
          .ft-topbar  { display: flex !important; }
        }
      `}</style>
    </>
  )
}

/* ── Icons ──────────────────────────────────── */
function DashIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
}
function TxIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
}
function TagIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
}
function BudgetIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
}
function GoalIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
}
function ReportIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
}
function ProfileIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function LogoutIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
}
function MenuIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
}
function CloseIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
}
