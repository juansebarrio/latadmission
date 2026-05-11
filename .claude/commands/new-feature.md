---
name: new-feature
description: Scaffold a new feature folder under src/features/ following project conventions
---

Creá un nuevo feature folder para `$ARGUMENTS` siguiendo la estructura del proyecto.

Pasos:
1. Creá la carpeta `src/features/$ARGUMENTS/` con subcarpetas: `components/`, `hooks/`, `lib/`, `server/`
2. Creá `src/features/$ARGUMENTS/types.ts` con un type placeholder:
   ```typescript
   // Types for the $ARGUMENTS feature
   // Import DB types: import type { Database } from '@/types/database'
   ```
3. Creá `src/features/$ARGUMENTS/index.ts` vacío con comentario:
   ```typescript
   // Public exports for the $ARGUMENTS feature
   ```
4. Creá `src/features/$ARGUMENTS/server/queries.ts`:
   ```typescript
   import { createServerClient } from '@/lib/supabase/server'
   
   // DB queries for $ARGUMENTS
   ```
5. Creá `src/features/$ARGUMENTS/server/actions.ts`:
   ```typescript
   'use server'
   import { createServerClient } from '@/lib/supabase/server'
   import { revalidatePath } from 'next/cache'
   
   // Server Actions for $ARGUMENTS
   ```

Después de crear, preguntarme:
- ¿Esta feature necesita una migration nueva? Si sí, usá la skill `migration`.
- ¿Cuál es el primer componente o query a implementar?
