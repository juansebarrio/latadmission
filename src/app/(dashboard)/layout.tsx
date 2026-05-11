import { Sidebar } from '@/components/layout/Sidebar'
import { Toaster } from '@/components/ui/sonner'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar activeHref="/dashboard" />
      <main className="flex min-h-screen flex-1 flex-col overflow-hidden">
        {children}
      </main>
      <Toaster position="bottom-right" />
    </div>
  )
}
