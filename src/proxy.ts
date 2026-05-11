import { NextResponse, type NextRequest } from 'next/server'

export function proxy(_request: NextRequest) {
  // Sesión actual: kanban mockeado en memoria, sin auth ni Supabase real.
  // Cuando se conecte Supabase Auth, importar updateSession de
  // '@/lib/supabase/proxy' y reemplazar este pass-through.
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
