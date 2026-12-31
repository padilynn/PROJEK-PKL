import './globals.css'

export const metadata = {
  title: 'FinTrack – Personal Finance Management',
  description: 'Kelola keuangan pribadi Anda dengan mudah dan cerdas',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
