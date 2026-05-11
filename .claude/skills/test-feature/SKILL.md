---
name: test-feature
description: Use when writing tests for any part of the project. Covers Vitest for unit/integration and Playwright for E2E. What to test, what not to test, and conventions.
---

# Test Skill · LatAdmissions

## Stack de testing

- **Unitarios / integración:** Vitest
- **E2E:** Playwright
- **NO usar:** Jest (no está configurado), React Testing Library para snapshots (frágil)

## Qué testear

### Siempre testear

- Lógica de `lib/` — funciones puras, sin side effects (ej: `normalizePhone`, `calculateColdLeads`)
- Server Actions y API routes — al menos el happy path + un error de validación
- RLS policies — que un usuario no puede ver datos de otro
- Webhook validation — que un signature inválido devuelve 401
- Transformaciones de datos críticas (ej: parsing del payload de WhatsApp)

### Testear si el tiempo lo permite

- Componentes complejos con lógica de UI (ej: drag & drop del kanban)
- Flujos E2E completos (login → crear lead → mover stage)

### No testear

- Componentes puramente visuales sin lógica
- Comportamiento de librerías de terceros (ya tienen sus propios tests)
- Tipos de TypeScript (el compiler los valida)
- Cosas que cambiarán pronto

## Estructura de archivos

```
# Unitarios: junto al archivo fuente
src/features/leads/lib/phone-normalizer.ts
src/features/leads/lib/phone-normalizer.test.ts

# E2E: en carpeta raíz
e2e/
├── auth.spec.ts
├── lead-crud.spec.ts
└── whatsapp-flow.spec.ts
```

## Ejemplo unitario (Vitest)

```typescript
// src/features/leads/lib/phone-normalizer.test.ts
import { describe, it, expect } from 'vitest'
import { normalizePhoneE164 } from './phone-normalizer'

describe('normalizePhoneE164', () => {
  it('agrega prefijo de Argentina si no tiene código de país', () => {
    expect(normalizePhoneE164('1123456789', 'AR')).toBe('+541123456789')
  })

  it('mantiene el número si ya tiene código de país', () => {
    expect(normalizePhoneE164('+525512345678', 'MX')).toBe('+525512345678')
  })

  it('devuelve null si el número es inválido', () => {
    expect(normalizePhoneE164('123', 'AR')).toBeNull()
  })
})
```

## Ejemplo E2E (Playwright)

```typescript
// e2e/lead-crud.spec.ts
import { test, expect } from '@playwright/test'

test('crear un lead manualmente desde el dashboard', async ({ page }) => {
  // Login
  await page.goto('/login')
  await page.fill('[name="email"]', process.env.TEST_USER_EMAIL!)
  await page.click('[type="submit"]')
  // ... magic link flow ...

  // Navegar al dashboard
  await page.goto('/dashboard')
  await expect(page.getByText('Pipeline')).toBeVisible()

  // Abrir modal de nuevo lead
  await page.click('button:has-text("Nuevo lead")')
  await page.fill('[name="full_name"]', 'Ana García Test')
  await page.fill('[name="phone_e164"]', '+521234567890')
  await page.click('button:has-text("Crear lead")')

  // Verificar que aparece en el kanban
  await expect(page.getByText('Ana García Test')).toBeVisible()
})
```

## Convenciones

- Nombres de test: `describe` con el nombre de la función/componente, `it` con "qué debería pasar"
- Usar `toMatchInlineSnapshot()` con moderación — se rompen fácil
- Para tests que requieren DB: usar la instancia local de Supabase (`supabase start`)
- Para tests de API routes: usar `Request` y `Response` nativos de Web API, no mock completo

## Setup de Vitest

Agregar en `package.json`:
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:run": "vitest run"
  }
}
```

Crear `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```
