# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-11-15T09:30:00-04:00
> **Actualizado por:** Arquitecto de Software (sesión de setup inicial)

---

## ✅ Listo para Revisión

### Fase 0 — Landing Page Interactiva + Simulador UI

| Campo | Detalle |
|---|---|
| **Módulo** | Landing Page / Fase 0 |
| **Rama** | `main` (commit inicial) |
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
