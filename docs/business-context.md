# Business Context · LatAdmissions

> Contexto detallado del cliente y su negocio. Se carga **solo cuando es relevante** (decisiones de UX, copy, modelado de dominio). Para reglas técnicas y stack, ver `CLAUDE.md` en la raíz.

## Cliente: Mariano Turzi

### Perfil académico
- **PhD International Studies** · Johns Hopkins University, SAIS
- **Profesor** · NYU, Universidad Torcuato Di Tella, Universidad Católica Argentina, Universidad del CEMA, Universidad Austral, Deusto (España)
- **Columnista** · Foreign Policy
- **Autor** · libros publicados con Springer y otros sellos académicos sobre BRICS, geopolítica, China-LATAM
- **Voz pública** · citado en AP, Foreign Policy y prensa internacional sobre Argentina, Milei, geopolítica
- **Ubicación:** Argentina

### Implicaciones para el producto
- **Tono del producto:** sobrio, profesional, peer-to-peer académico. Sin lenguaje de "agencia" o "startup"
- **Calidad esperada:** alta. El sistema debe estar a la altura de un PhD de SAIS
- **Voz del feedback futuro:** la voz es de Mariano (cuando exista módulo 2 de IA). En fase 1 todo es manual
- **Credibilidad como diferencial:** sus credenciales son un activo subexplotado en el sitio actual

### Diferenciadores articulados por él
Información valiosa para copy y producto:
- **Único foco LATAM** (vs Crimson, Admit Forward que son anglo)
- **All inclusive:** flat fee, sin cobro por horas, sin condiciones extra
- **Trabaja lunes a lunes, hasta las 2 AM** (porque MEX está 3h atrás)
- **Personalización + ROI** — lo que destacan los testimonios

### Testimonio público en LinkedIn
> "100% success rate — admissions to every program I applied to. They were relentlessly attentive, always available and consistently one step ahead. Every strategy, every essay, every interview prep session was thoughtful, precise, and deeply tailored to who I am and what I want to build."

## Negocio: LatAdmissions

### Producto
- Consultoría de admisiones a **MBA top globales**, exclusivamente para **latinoamericanos**
- Marca registrada: LatAdmissions®
- Sitio actual: latadmissions.mydurable.com (Durable, no-code)

### Volumen y operación actual
- **12 clientes activos en paralelo**
- **1–2 clientes nuevos por mes**
- **Pipeline de leads simultáneos:** ~30–50 (estimación)
- Mariano atiende **uno a uno, sin equipo**
- Comunicación con clientes vía **WhatsApp personal**
- Documentos viven en **Google Drive**
- Calendario con **Koalendar**
- Pagos vía **Stripe Payment Links manuales**

### Audiencia geográfica
1. México (mayoritario)
2. Perú
3. Colombia
4. Argentina (minoría)

→ Esto define decisiones técnicas: **Stripe primario** (no MercadoPago), **español neutro y bilingüe**, **sin argentinismos** en copy.

### El flujo real de captación (NO el que asumimos al principio)
1. Mariano ve reactions en posts de MBA en LinkedIn
2. Identifica candidatos viables manualmente
3. Les manda mensaje en LinkedIn (tiene un funnel automatizado de mensajes ya armado, parece ProspectIn)
4. Cuando conectan, los lleva a WhatsApp y Koalendar

**Esto es lo que más tiempo le consume hoy** y donde el sistema tiene más impacto.

### Pain real con leads
> "Hace dos meses perdí mi teléfono... y perdí todos los que no tenía agendados."

Los leads viven en su celular sin agendar. **Esto valida el CRM como pieza central de fase 1.**

### Programa de servicio (los 7 pasos)
1. Application Strategy
2. Profile Evaluation
3. Essay Editing
4. Recommendation Letters
5. Resume Building
6. Interview Prep
7. Decision

3 tracks: Essential, Standard, Comprehensive (detalle pendiente de Mariano).

Programa de referidos: USD 100/amigo + 30% off pareja.

## Scope de fase 1 (lo que vamos a construir AHORA)

**Solo:** Pipeline de leads + Kanban configurable + Integración WhatsApp Business API.

### Qué entra
- Dashboard con vista kanban del funnel de ventas
- CRUD completo de leads (crear manual, editar, mover, archivar)
- Stages configurables por Mariano
- Sistema de notas, tags, búsqueda, filtros
- Conexión bidireccional con WhatsApp Business API (Meta directo)
- Asociación automática de mensajes a leads por número
- Sistema de alertas básicas (leads fríos por días sin actividad)
- Onboarding completo del sistema

### Qué NO entra en fase 1
- IA con MD personal de Mariano → módulo 2
- Generación automática de mensajes → módulo 2
- Recordatorios automáticos basados en eventos → módulo 2
- LinkedIn auto-content → módulo a explorar
- Web institucional → módulo bonificado paralelo
- Cal.com integrado → on-demand
- Pagos automatizados → on-demand
- Procesamiento de archivos → fase 3 (back office)

## Posicionamiento competitivo

| Competidor | Origen | Notas |
|---|---|---|
| Crimson Education | Global | Premium opaco, USD 25-100k |
| ICC | US | Catálogo abierto desde USD 500 |
| GSG Education | LATAM | Personal pero opaco |
| The U For You | LATAM | Career Design propio |
| Nexstep | Chile | Personal, transparente, multi-postgrado |
| Admit Forward | Canadá | Solo M7, muy serio (mencionado por Mariano) |
| Merchant MBA | Argentina | Mariano dice "delincuentes" |
| MBA Tutors | Argentina | Mencionado por Mariano |
| Admitted | Perú | Mencionado por Mariano |
| Olvera Admit | México | Nuevo, mencionado por Mariano |

**Posicionamiento target de LatAdmissions:** "estudio moderno" — personal + transparente + foco MBA puro + autoridad académica.

## Pricing del proyecto

- **Módulo 1 (fase 1):** Caso 1 ad-honorem (ver propuesta)
- **Módulo 2 (IA personal):** USD a definir, 3-4 semanas
- **Módulo bonificado (Web):** sin costo, 2 semanas en paralelo
- **Sprints on-demand:** USD 800-1.500 por módulo
- **Retainer post-launch:** USD 250/mes (cubre infra)
- **API costs:** pass-through con cuentas del cliente
- **Valor de mercado de fase 1 (referencia):** USD 12-16K

### Contraprestaciones del Caso 1 (firmadas en contrato)
- Case study formal con métricas pre/post
- Testimonio en video a los 90 días post-launch
- Derecho a usar capturas del dashboard en deck de venta JS80
- Intro a 2-3 contactos de su red académica/profesional

## Decisiones técnicas con razón

### Por qué single-user en fase 1
Mariano confirmó que trabaja solo. Schema preparado para multi-user en el futuro pero sin features de multi-user en fase 1.

### Por qué Meta Cloud API directo (sin BSP)
Volumen bajo (12 clientes activos + 30-50 leads) hace que la 24h customer service window cubra prácticamente todo. Sin templates pagos en fase 1 = sin costos variables.

### Por qué Trigger.dev v3
Type-safety nativa con Next.js + TypeScript, pricing predecible para volumen bajo, DX superior para debugging de jobs async.

### Por qué stages configurables (no hardcoded)
Mariano puede tener un funnel distinto al default. Le damos flexibilidad para que el sistema se adapte a su criterio.

### Por qué soft delete en leads
Datos del cliente son sensibles. Mejor archivar y mantener historial que perder data por error.

### Por qué `phone_e164` formato estandarizado
Para asociar mensajes WhatsApp por número exacto. Sin esto, los leads quedan sin asociar.

## Preguntas abiertas con Mariano

Estas bloquean decisiones específicas. Chequear antes de codear:

1. **Ticket promedio por track** — para validar ROI con métricas reales
2. **Detalle de los 3 tracks** — qué los diferencia exactamente
3. **Cómo prioriza hoy mentalmente** — define orden default del kanban
4. **Tiempos típicos por stage** — define `cold_threshold_days` por defecto
5. **Mensajes de muestra** — input para módulo 2 (IA) en el futuro
6. **Visibilidad académica** — si quiere mostrar SAIS/NYU/Foreign Policy en marca/web
7. **Número que va a usar para WhatsApp Business** — define setup técnico

## Cosas que NO se ofrecen en fase 1

- Lead-gen por scrape de likes en LinkedIn (descartado por riesgo de ban)
- Voice agent con Eleven Labs (futuro)
- Web client portal para clientes finales (módulos avanzados)
- Migración de Drive a Supabase Storage (no hay justificación todavía)
