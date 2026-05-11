import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search } from 'lucide-react'

export default function DashboardPage() {
  // El kanban real se monta en el Bloque K. Esta página es el chrome de /dashboard
  // (eyebrow + título + tabs + filtros + área para el board).
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-start justify-between border-b border-zinc-200 bg-white px-10 pt-8 pb-6">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-zinc-400">
            Pipeline de leads
          </div>
          <h1 className="mt-1 text-3xl font-semibold text-zinc-900">
            12 leads <span className="italic font-normal text-violet-600">en proceso</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              type="search"
              placeholder="Buscar lead o escuela…"
              className="h-10 w-72 pl-9"
            />
          </div>
          <Button className="h-10 bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">
            + Nuevo lead
          </Button>
        </div>
      </header>

      <nav className="flex items-center gap-6 border-b border-zinc-200 bg-white px-10">
        <button className="border-b-2 border-zinc-900 px-1 py-3 text-sm font-medium text-zinc-900">
          Pipeline Kanban
        </button>
        <button className="px-1 py-3 text-sm text-zinc-500 hover:text-zinc-700" disabled>
          Evaluación de perfiles
        </button>
        <button className="px-1 py-3 text-sm text-zinc-500 hover:text-zinc-700" disabled>
          Próximas calls
        </button>
      </nav>

      <section className="flex flex-1 items-center justify-center px-10 py-12 text-sm text-zinc-500">
        Kanban próximamente · se completa en el Bloque K.
      </section>
    </div>
  )
}
