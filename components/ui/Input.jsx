'use client'

export default function Input({ label, error, icon, ...props }) {
  return (
    <div>
      {label && (
        <label className="block text-xs font-medium mb-1.5" style={{ color: '#8B9FC5' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{
            position: 'absolute', left: 12, top: '50%',
            transform: 'translateY(-50%)', color: '#4B5A7A', fontSize: 15,
          }}>
            {icon}
          </span>
        )}
        <input
          {...props}
          className="w-full text-sm rounded-xl transition-all duration-150"
          style={{
            background: '#080D14',
            border: `1px solid ${error ? '#F43F5E' : '#1A2540'}`,
            color: '#F0F4FF',
            padding: icon ? '10px 12px 10px 36px' : '10px 12px',
            outline: 'none',
          }}
          onFocus={e => { if (!error) e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
          onBlur={e  => { e.target.style.borderColor = error ? '#F43F5E' : '#1A2540'; e.target.style.boxShadow = 'none' }}
        />
      </div>
      {error && <p className="text-xs mt-1" style={{ color: '#F43F5E' }}>{error}</p>}
    </div>
  )
}
