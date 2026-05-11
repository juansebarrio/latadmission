---
name: migration
description: Create a new Supabase migration following project conventions. Use when adding tables, columns, or changing DB structure.
---

Voy a crear una nueva migration de Supabase para `$ARGUMENTS`.

Antes de crear, voy a:
1. Revisar `supabase/migrations/` para saber el próximo número de secuencia
2. Usé la skill `migration` para asegurarme que el formato sea correcto

Preguntas antes de crear:
- ¿Esta migration crea una nueva tabla, altera una existente, o agrega solo índices/policies?
- ¿Qué tabla(s) involucra?
- ¿Tiene relación con otras tablas? (para definir FK correctamente)

Luego:
1. Creo el archivo `supabase/migrations/00X_$ARGUMENTS.sql`
2. Incluyo tabla, RLS, índices y triggers siguiendo la skill
3. Sugiero el comando para probar: `npm run db:reset`
4. Agrego la decisión en `docs/decisions.md` si la migration es no-obvia
