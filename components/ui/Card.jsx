export default function Card({ children, className = '', style = {}, hover = false }) {
  return (
    <div
      className={`rounded-2xl ${className} ${hover ? 'transition-all duration-200 hover:-translate-y-0.5' : ''}`}
      style={{
        background: '#131C2E',
        border: '1px solid #1A2540',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
