# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-11-16
> **Actualizado por:** Claude (Opus 5.5) — Auditoría integral de Landing + Demo

---

## ✅ Listo para Revisión

### Auditoría Integral — Landing Page + Demo (Fase 0)

| Campo | Detalle |
|---|---|
| **Módulo** | Landing Page / Simulador / Identidad visual |
| **Rama** | `develop` (commit auditado `7321864`) |
| **Fecha** | 2026-11-16 |
| **Archivos creados** | `.ai/AUDIT_LANDING_DEMO.md` (reporte completo + checklist) |
| **Archivos modificados** | `.ai/HANDOFF.md` (este archivo) |
| **Código de producción** | ❌ No modificado. Esperando aprobación del equipo. |

**Hallazgos principales (detalle y soluciones en el reporte):**

- 🔴 **Paleta oficial no implementada.** Todo el sitio usa Petróleo/Menta/Dorado; Midnight Navy `#111827`, Cool White `#F3F4F6` y Yellow Sun `#FFC01A` no aparecen en el código. `ARCHITECTURE.md §4` documenta la paleta vieja → requiere **ADR #6** antes de migrar. Tokens y mapa de migración listos en §2.3 del reporte.
- 🔴 **CTAs "Únete a la Beta" sin acción** (`Navbar.tsx:45,73`, `Hero.tsx:39`): la landing no captura leads.
- 🔴 **Afirmaciones no verificables o falsas**: "+200 pre-inscritos", "Funciona offline", "PWA instalable".
- 🔴 **`PhoneSimulator.tsx`**: subcomponentes definidos dentro del render (remontan en cada render), posts con `id: 0` fijo (keys duplicadas al repetir la demo), `setTimeout` sin cleanup.
- 🔴 **Contraste**: texto `white/20–40` entre 1.9:1 y 3.8:1 (incumple WCAG AA).
- 🟡 La demo **no muestra tasas BCV/USDT** y el saldo no cambia tras enviar.
- 🟡 `npx oxlint` → **7 warnings** (el handoff anterior decía 0). `npm run build` ✅ OK.
- 🟡 `public/_redirects`: redirect a nivel de dominio posiblemente no soportado por Cloudflare Pages; verificar.

**Decisiones bloqueantes para los fundadores** (ver §5 del reporte): aprobación de la paleta/ADR #6, qué tasa aplica Vaivén al convertir, qué significa "dólares" (USD vs USDT, con validación legal), proveedor del formulario de beta, y si se crea `/aliados`.

### Fase 0 — Landing Page Interactiva + Simulador UI

| Campo | Detalle |
|---|---|
| **Módulo** | Landing Page / Fase 0 |
| **Rama** | `develop` (commit inicial `1b836d7`) |
| **Fecha** | 2026-11-13 |
| **Archivos creados** | |

```
index.html                       — HTML base (lang="es", meta tags, theme-color)
vite.config.ts                   — Vite 8 + React + Tailwind v4 plugin
package.json                     — Deps: react 19, tailwindcss v4, lucide-react
public/favicon.svg               — Logo "V" con gradiente menta
src/main.tsx                     — Entry point
src/App.tsx                      — Layout + ambient glow orbs
src/index.css                    — @theme paleta corporativa + glassmorphism + animaciones
src/components/Navbar.tsx        — Nav fija con glassmorphism al scroll, responsive
src/components/Hero.tsx          — Hero section con lema, CTAs, social proof
src/components/PhoneSimulator.tsx — ⭐ Simulador interactivo (wallet/send/wall)
src/components/Features.tsx      — 6 cards propuesta de valor
src/components/Security.tsx      — 6 items seguridad + card blindaje social
src/components/Footer.tsx        — Roadmap visual + status Fase 0
```

| Decisiones técnicas | |
|---|---|
| Tailwind v4 | `@tailwindcss/vite` plugin, colores en `@theme` CSS |
| Simulador | 3 pantallas (Wallet → Send → Wall) con state machine React |
| Regla PRD | Muro social NO muestra montos — implementado y verificado |
| Build | `npm run build` — 0 errores, 0 warnings, ~80 KB gzip |

| Puntos críticos | |
|---|---|
| Google Fonts | Se carga vía `@import url()` — considerar `@fontsource/inter` para offline |
| Assets | Directorio `src/assets/` eliminado — verificar que no queden imports rotos |

---

## 🔨 En Progreso

*(Nada en progreso actualmente)*

---

## 📋 Backlog Inmediato (Siguiente Tarea)

### ⭐ Prioridad 0 — Ejecutar mejoras aprobadas de la auditoría

> Fuente: [`.ai/AUDIT_LANDING_DEMO.md`](AUDIT_LANDING_DEMO.md) §4.2 y checklist §5. **Ejecutar solo los ítems que el equipo apruebe.**

1. **C1** — ADR #6 + reescribir `ARCHITECTURE.md §4` con la paleta oficial (Navy / Cool White / Yellow Sun).
2. **Q1** — Migrar tokens en `src/index.css` y aplicar el mapa de migración en todos los componentes, `favicon.svg` y `theme-color`.
3. **C3 / Q7** — Corregir copy: quitar afirmaciones no verificables y jerga interna ("Fase 0", "PRD", "feature flag").
4. **C4** — Refactor de `PhoneSimulator.tsx` (componentes fuera del render, ids únicos, timer con cleanup). Meta: `npx oxlint` con 0 warnings.
5. **Q4 / Q5** — Ticker de tasas BCV/USDT (marcado "demo") y saldo derivado en la demo.
6. **Q6 / C5** — Accesibilidad y contraste (≥ 4.5:1 en todo el texto).
7. **C2** — Formulario de lista de espera (cuando se decida el proveedor).

La Fase 1 (backend) puede avanzar en paralelo; estas tareas solo tocan el frontend.

### Fase 1, Sprint 1 — Backend Core + Ledger Engine

1. **Inicializar backend:**
   - Crear `/backend` con Node.js + Express + TypeScript
   - Configurar Prisma con PostgreSQL
   - Aplicar schema de `ARCHITECTURE.md` (sección 5)

2. **Motor del Libro Mayor (`ledger-service.ts`):**
   - `createP2PTransfer(senderId, receiverId, currency, amountMinor, idempotencyKey, note?)`
   - `createConversion(userId, fromCurrency, toCurrency, rateQuoteId, amountMinor, idempotencyKey)`
   - `getBalance(accountId)` → derivado de suma de `LedgerEntry`
   - Transacciones serializables con `SELECT ... FOR UPDATE`

3. **Tests unitarios obligatorios:**
   - Suma cero: para cada transacción, `Σ débitos = Σ créditos` por moneda
   - Idempotencia: misma `idempotencyKey` → mismo resultado sin re-ejecutar
   - Sin negativos: transferencia que deje saldo < 0 → rechazada
   - Concurrencia: dos transfers simultáneos al mismo sender → solo uno procede si saldo insuficiente

---

## 🗒️ Notas para el Próximo Agente

- El proyecto actualmente es **solo frontend** (landing page en la raíz). En Fase 1, la estructura se reorganizará en monorepo con `/frontend` y `/backend`.
- La landing page se puede servir con `npm run dev` (Vite dev server en `:5173`).
- El schema Prisma documentado en `ARCHITECTURE.md` sección 5 es el diseño aprobado — implementar tal cual, salvo que se encuentre un problema técnico justificado (documentar en ADR).
- Verificar que la versión de Node.js del entorno soporte las features usadas (ESM, etc.).

---

## 📝 Historial de Handoffs

| Fecha | Agente | Tarea | Estado |
|---|---|---|---|
| 2026-11-13 | Antigravity (Gemini) | Fase 0: Landing Page + Simulador | ✅ Completada |
| 2026-11-15 | Antigravity (Gemini) | Setup infraestructura AI (.ai/, GEMINI.md, .cursor/) | ✅ Completada |
| 2026-11-16 | Claude (Opus 5.5) | Auditoría integral Landing + Demo → `.ai/AUDIT_LANDING_DEMO.md` | ✅ Completada (pendiente aprobación de mejoras) |
