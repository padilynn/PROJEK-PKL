'use client'

import dynamic from 'next/dynamic'

// ssr: false — Sidebar tidak dirender di server sama sekali.
// Browser extension (Bitdefender, dll) inject atribut bis_skin_checked ke setiap
// div sebelum React hydrate, menyebabkan hydration mismatch di seluruh tree Sidebar.
// Dengan ssr: false, tidak ada HTML Sidebar dari server, sehingga tidak ada tree
// yang bisa mismatch saat client mount.
const Sidebar = dynamic(() => import('./Sidebar'), { ssr: false })

export default function DashboardShell({ user, children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#080D14' }}>
      <Sidebar user={user} />
      <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div className="main-content">
          {children}
        </div>
      </main>
      <style>{`
        @media (max-width: 1023px) { .main-content { padding-top: 56px; } }
        @media (min-width: 1024px) { .main-content { padding-top: 0; } }
      `}</style>
    </div>
  )
}
