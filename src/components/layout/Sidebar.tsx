import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

type NavItem = {
  label: string
  href: string
  badge?: number | string
  disabled?: boolean
}

const navItems: NavItem[] = [
  { label: 'Pipeline', href: '/dashboard' },
  { label: 'Clientes', href: '/clientes', disabled: true },
  { label: 'Cola IA', href: '/cola-ia', badge: 0, disabled: true },
  { label: 'Métricas', href: '/metricas', disabled: true },
  { label: 'Referidos', href: '/referidos', disabled: true },
  { label: 'Configuración', href: '/configuracion', disabled: true },
]

export function Sidebar({ activeHref = '/dashboard' }: { activeHref?: string }) {
  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="px-6 pt-6 pb-8">
        <div className="text-xl font-semibold tracking-tight text-zinc-900">
          latadmissions<span className="text-violet-600">.</span>
        </div>
        <div className="mt-1 text-[10px] font-medium uppercase tracking-widest text-zinc-400">
          Dashboard · Mariano
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {navItems.map((item) => {
          const isActive = item.href === activeHref
          const baseClasses =
            'flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors'
          if (item.disabled) {
            return (
              <span
                key={item.href}
                className={`${baseClasses} cursor-not-allowed text-zinc-400`}
                aria-disabled
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 ? (
                  <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
                    {item.badge}
                  </span>
                ) : null}
              </span>
            )
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${baseClasses} ${
                isActive
                  ? 'bg-zinc-100 font-medium text-zinc-900'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 ? (
                <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          )
        })}
      </nav>

      <div className="mx-3 mb-6 mt-auto rounded-md border border-zinc-200 bg-white p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-sm font-semibold text-white">
            MC
          </div>
          <div className="flex-1 leading-tight">
            <div className="text-sm font-medium text-zinc-900">Mariano Caro</div>
            <div className="text-xs text-zinc-500">Founder</div>
          </div>
          <ChevronRight className="h-4 w-4 text-zinc-400" />
        </div>
      </div>
    </aside>
  )
}
