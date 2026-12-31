'use client'

export default function Button({
  children, onClick, type = 'button', variant = 'primary',
  disabled = false, className = '', size = 'md', icon = null,
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 cursor-pointer select-none'

  const sizes = {
    xs: 'px-3 py-1.5 text-xs',
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm',
  }

  const variants = {
    primary: {
      background: 'linear-gradient(135deg,#3B82F6,#2563EB)',
      color: '#fff',
      boxShadow: '0 2px 12px rgba(59,130,246,0.3)',
    },
    danger: {
      background: 'linear-gradient(135deg,#F43F5E,#E11D48)',
      color: '#fff',
      boxShadow: '0 2px 12px rgba(244,63,94,0.25)',
    },
    success: {
      background: 'linear-gradient(135deg,#10B981,#059669)',
      color: '#fff',
      boxShadow: '0 2px 12px rgba(16,185,129,0.25)',
    },
    ghost: {
      background: 'transparent',
      color: '#8B9FC5',
      border: '1px solid #1A2540',
    },
    subtle: {
      background: '#1A2540',
      color: '#8B9FC5',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${className}`}
      style={{
        ...variants[variant],
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      {icon && <span className="text-base leading-none">{icon}</span>}
      {children}
    </button>
  )
}
