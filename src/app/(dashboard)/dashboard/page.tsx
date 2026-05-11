import { Suspense } from 'react'
import { fetchKanbanData, KanbanBoard } from '@/features/kanban'

export default async function DashboardPage() {
  const { stages, leads } = await fetchKanbanData()
  return (
    <Suspense>
      <KanbanBoard stages={stages} leads={leads} />
    </Suspense>
  )
}
