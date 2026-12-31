export default function Badge({ children, type, size = 'sm' }) {
  const styles = {
    income:  { background: '#10B98115', color: '#10B981', border: '1px solid #10B98130' },
    expense: { background: '#F43F5E15', color: '#F43F5E', border: '1px solid #F43F5E30' },
    default: { background: '#3B82F615', color: '#3B82F6', border: '1px solid #3B82F630' },
  }
  const s = styles[type] || styles.default
  return (
    <span
      className="inline-flex items-center gap-1 font-medium rounded-full"
      style={{ ...s, padding: size === 'sm' ? '2px 8px' : '3px 10px', fontSize: size === 'sm' ? 11 : 12 }}
    >
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
      {children}
    </span>
  )
}
