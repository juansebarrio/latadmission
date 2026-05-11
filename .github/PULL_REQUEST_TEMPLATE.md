## Qué hace este PR

<!-- Una oración. Qué cambia, no cómo lo hace. -->

## Cómo verificar que funciona

<!-- Pasos para que el reviewer pueda probar. Cuanto más concreto, mejor. -->

1. 
2. 
3. 

## Screenshots / Output

<!-- Si es UI: screenshot. Si es backend: output del test o del log relevante. -->

## Decisiones que tomé

<!-- Si elegiste entre dos opciones, explicá por qué esta. Si es obvio, dejá vacío. -->

## Checklist

- [ ] Los tests pasan localmente (`npm run test:run`)
- [ ] El type check pasa (`npm run type-check`)
- [ ] No hay `console.log` de debug sin intención
- [ ] No hay `any` de TypeScript sin comentario explicando por qué
- [ ] Si hay migration nueva: tiene RLS + índices + fue probada con `npm run db:reset`
- [ ] El PR tiene menos de ~300 líneas de cambio (si tiene más, dividir)
- [ ] Si tomé una decisión técnica no-obvia: la agregué a `docs/decisions.md`
