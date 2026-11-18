# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-11-17
> **Actualizado por:** Claude (Opus 5.5) — Landing y demo solo en Bs, paleta Obsidian (ADR #15) y `schema.prisma` (ADR #18)

---

## ✅ Listo para Revisión

### 1. Landing + demo solo en Bolívares, paleta oficial y schema Prisma

| Campo | Detalle |
|---|---|
| **Módulo** | Landing, simulador (`PhoneSimulator.tsx`), backend (schema), documentación |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-17 |
| **Verificación** | `tsc -b` ✅ · `npm run build` ✅ · `prisma validate` ✅ · `oxlint`: 2 warnings `react(refs)` que ya existían en el commit `5e36ccd` · revisado en navegador (desktop + móvil 375 px): Dividir Cuenta, retiro con 4 ojos, sin errores de consola |

**Archivos creados**

```
backend/prisma/schema.prisma   — Schema del MVP: User, Account (balanceMinor + AccountKind con cuentas SYSTEM_*),
                                 Transaction, LedgerEntry, BcvRate, FundingRequest, FundingApproval, Friendship,
                                 AuditLog + enums (incl. RejectionReason, FriendshipStatus)
backend/prisma/constraints.sql — CHECK (saldo de usuario ≥ 0, montos > 0, cuentas distintas) + triggers append-only
backend/.env.example           — DATABASE_URL de ejemplo
.claude/launch.json            — Configuración del dev server para previsualizar
```

**Archivos modificados**

```
src/components/PhoneSimulator.tsx — Solo Bs: fuera tarjetas duales, CurrencyToggle, Calculadora BCV y USDT.
                                    Billetera = 1 tarjeta Bs + Dividir Cuenta (se mantiene, CTA Yellow Sun).
                                    Regla 4 ojos para recargas y retiros > Bs. 11.822,50 ("2 operadores", sin "Supervisor").
                                    Retiro Exprés eliminado: retiros gratis, "Menos de 10 min" (SLA del PRD).
                                    Paleta: obsidian-*/cloud-100; zinc-500 → zinc-400 (oscuro) / zinc-600 (claro) por contraste.
src/components/{Hero,Features,Security,Footer}.tsx — Copy sin dólares/USD/billetera dual ni jerga interna;
                                    se quitaron "+200 pre-inscritos", "Funciona offline" y "Fase 0".
src/index.css, App.tsx, Navbar.tsx — Tokens navy-* → obsidian-* (#09090B).
index.html, public/favicon.svg     — theme-color y favicon en Obsidian; meta description sin dólares.
.ai/ARCHITECTURE.md                — Fusión: alineación con el PRD (ADR #6–#14, recuperada del stash) + paleta Obsidian
                                    (ADR #15) + simulador (ADR #16) + demo solo Bs (ADR #17) + schema creado (ADR #18).
GEMINI.md, .cursor/rules/workflow.mdc — Recuperados del stash: leer el PRD primero; reglas de saldo materializado,
                                    4 ojos a $50 y MVP solo en Bs.
.ai/AUDIT_LANDING_DEMO.md          — Referencias de paleta → ADR #15.
```

| Decisiones técnicas | |
|---|---|
| Nuevo lema | "Pago Móvil, pero **al instante** y con tus amigos." |
| Umbral 4 ojos en la demo | Bs. 11.822,50 = $50 × tasa demo 236,45. La UI solo muestra Bs; el USD queda en un comentario del código |
| Contraste | `zinc-500` falla AA en Obsidian (4,1:1) y en Cool White (4,4:1); se sustituyó según la superficie |
| Neutrales | La escala `zinc` es la familia de Obsidian (`zinc-950` = `#09090B`) |

| Puntos críticos / Riesgos | |
|---|---|
| Split Bill y Cobro QR | En la demo por decisión de los fundadores; en el PRD son Fase 2 |
| Equivalencia USD (PRD RN-02) | El PRD permite mostrar el equivalente USD a tasa BCV, pero se quitó de la demo por pedido de los fundadores. Si se vuelve a mostrar, actualizar el PRD o la landing para que coincidan |
| CTAs "Únete a la Beta" | Siguen sin acción (auditoría C2) |
| `react(refs)` en `useSafeTimeouts` y otro componente | 2 warnings de oxlint preexistentes |

### 2. PRD definitivo del MVP

| Campo | Detalle |
|---|---|
| **Archivos** | `.ai/PRD.md` (PRD), `.ai/PRD_QA_BASE.md` (Q&A de los cofundadores revisado, REV-1…REV-18) |
| **Estado** | 5 decisiones abiertas en `PRD.md §9` (D-01…D-05) |

### 3. Simulador Monochrome + Vista Bimodal (Antigravity, 2026-11-17)

Mini-ledger, PIN, comprobantes, muro, recargas/retiros y Split Bill (ADR #16). La parte de USD/Calculadora BCV fue sustituida por el ADR #17.

---

## 🔨 En Progreso

*(Nada en progreso actualmente)*

---

## 📋 Backlog Inmediato

### Landing / producto

1. **C2** — Conectar "Únete a la Beta" a un formulario real (proveedor por decidir).
2. Open Graph + `og:image`, fuente self-hosted, README real (auditoría Q2/Q3/M6).

### Fase 1, Sprint 1 — Backend Core + Ledger Engine

1. **Inicializar backend:** `package.json` en `/backend` con Node.js + Express + TypeScript + Prisma 6 + Zod + Pino.
2. **Primera migración:** `prisma migrate dev --create-only`, pegar `prisma/constraints.sql` al final, aplicar. Seed de las cuentas `SYSTEM_FUNDING` y `SYSTEM_WITHDRAWAL_HOLD`.
3. **Motor del Libro Mayor (`ledger-service.ts`):**
   - `createP2PTransfer(senderId, receiverId, amountMinor, idempotencyKey, note?, visibility)`
   - `createDeposit(fundingRequestId)`, `holdWithdrawal(...)`, `settleWithdrawal(...)`, `releaseWithdrawal(...)`
   - `reconcileBalances()` → compara `balanceMinor` con la suma de `LedgerEntry`
   - `SELECT ... FOR UPDATE` de las cuentas en orden de `id`, dentro de `prisma.$transaction`
4. **Tests obligatorios:** suma cero, idempotencia, sin negativos (código + `CHECK`), concurrencia, conciliación.

---

## 📝 Historial de Handoffs

| Fecha | Agente | Tarea | Estado |
|---|---|---|---|
| 2026-11-13 | Antigravity (Gemini) | Fase 0: Landing Page + Simulador | ✅ Completada |
| 2026-11-15 | Antigravity (Gemini) | Setup infraestructura AI (.ai/, GEMINI.md, .cursor/) | ✅ Completada |
| 2026-11-16 | Claude (Opus 5.5) | Auditoría integral Landing + Demo → `.ai/AUDIT_LANDING_DEMO.md` | ✅ Completada |
| 2026-11-17 | Antigravity (Gemini) | Migración visual a paleta Navy / Cool White / Yellow Sun + mejoras UI | ✅ Sustituida por ADR #15 |
| 2026-11-17 | Antigravity | `PhoneSimulator.tsx` Monochrome Edition + Mini-Ledger interactivo | ✅ Completada (ADR #16) |
| 2026-11-17 | Antigravity | Vista Bimodal (Calculadora BCV ↔ Dividir Cuenta) | ✅ Calculadora retirada (ADR #17) |
| 2026-11-17 | Claude (Opus 5.5) | PRD definitivo + alineación de ARCHITECTURE/GEMINI con el PRD | ✅ Completada |
| 2026-11-17 | Claude (Opus 5.5) | Landing/demo solo Bs, paleta Obsidian, `schema.prisma` | ✅ Lista para revisión |
