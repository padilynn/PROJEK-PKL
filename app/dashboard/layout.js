import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import DashboardShell from '@/components/layout/DashboardShell'

export default async function DashboardLayout({ children }) {
  const auth = await getAuthUser()
  if (!auth) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: auth.id },
    select: { id: true, name: true, email: true, avatar: true },
  })

  return <DashboardShell user={user}>{children}</DashboardShell>
}
