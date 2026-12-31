'use client'

import { formatRupiah } from '@/lib/format'

export default function StatCard({ title, amount, icon, color, subtitle, trend }) {
  const isPositive = trend > 0
  return (
    <div
      className="rounded-2xl p-5 fade-up"
      style={{ background: '#131C2E', border: '1px solid #1A2540', position: 'relative', overflow: 'hidden' }}
    >
      {/* Glow accent */}
      <div style={{
        position: 'absolute', top: -30, right: -30,
        width: 100, height: 100,
        background: color,
        opacity: 0.06,
        borderRadius: '50%',
        filter: 'blur(20px)',
        pointerEvents: 'none',
      }} />

      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
          style={{ background: color + '18' }}
        >
          {icon}
        </div>
        {trend !== undefined && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              background: isPositive ? '#10B98118' : '#F43F5E18',
              color: isPositive ? '#10B981' : '#F43F5E',
            }}>
            {isPositive ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>

      <div>
        <p className="text-xs font-medium mb-1" style={{ color: '#4B5A7A' }}>{title}</p>
        <p className="text-xl font-bold tracking-tight" style={{ color }}>
          {formatRupiah(amount)}
        </p>
        {subtitle && (
          <p className="text-xs mt-1" style={{ color: '#4B5A7A' }}>{subtitle}</p>
        )}
      </div>
    </div>
  )
}
