export default function LoadingSpinner({ size = 32, fullPage = false }) {
  const spinner = (
    <div className="ft-spinner" style={{
      width: size, height: size,
      border: '2px solid #1A2540',
      borderTopColor: '#3B82F6',
      borderRadius: '50%',
    }} />
  )

  if (fullPage) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 300 }}>
        {spinner}
      </div>
    )
  }

  return (
    <div style={{ padding: 32, display: 'flex', justifyContent: 'center' }}>
      {spinner}
    </div>
  )
}
