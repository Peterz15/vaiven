# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-11-20
> **Actualizado por:** Antigravity — Integración de logotipo y favicons oficiales

---

## ✅ Listo para Revisión

### 0000. Integración de logotipo y favicons oficiales

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`index.html`, `Navbar.tsx`, `Footer.tsx`) y Simulador (`PhoneSimulator.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-20 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run build` (`tsc -b && vite build`) ✅ · `npm run lint` (`oxlint`): 0 errores, 2 warnings `react(refs)` preexistentes en `PhoneSimulator.tsx` |

**Archivos modificados**

```
index.html                        — Reemplazado /favicon.svg por /favicon.ico, /favicon-32x32.png y /apple-touch-icon.png;
                                    mantiene <meta name="theme-color" content="#09090B" /> sin duplicados
src/components/Navbar.tsx         — Importa logoVaiven (../assets/images/logo-vaiven.png); reemplaza el ícono "V" + texto por <img>
                                    con className="h-8 md:h-9 w-auto object-contain" y enlace con "flex items-center shrink-0"
src/components/Footer.tsx         — Importa logoVaiven; reemplaza el bloque de logo inferior izquierdo por <img> con
                                    className="h-6 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity"
src/components/PhoneSimulator.tsx — Importa logoVaiven; reemplaza el <h3>Vaivén</h3> del header de HomeScreen por <img> con
                                    className="h-6 w-auto object-contain" alineado con items-center junto a "Bs. · VES"
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Prompt de auditoría actualizado para logotipo y favicons
.ai/ARCHITECTURE.md               — Estructura de proyecto actualizada con los nuevos assets en public/ y src/assets/images/
```

| Decisiones técnicas | |
|---|---|
| Import estático con Vite | `logo-vaiven.png` se importa como módulo ES desde `../assets/images/logo-vaiven.png` (tipado por `vite/client` en `tsconfig.app.json`), permitiendo hashing automático en `dist/assets/` |
| Sin duplicación de `theme-color` | Se reordenó `<meta name="theme-color" content="#09090B" />` junto a los favicons reemplazando la etiqueta previa para no duplicar el meta tag |
| Alcance estricto | No se modificó ningún otro componente, texto ni regla de estilo fuera de los 4 archivos solicitados y la documentación `.ai/` |

| Puntos críticos / Riesgos | |
|---|---|
| `public/icon-512x512.png` y `public/favicon.svg` | `public/icon-512x512.png` quedó copiado a `dist/` pero aún no existe `manifest.webmanifest` enlazado; `public/favicon.svg` figuraba eliminado (`D`) en `git status` previo |
| Verificación visual pendiente | Verificado por typecheck, build y lint; pendiente inspección visual en navegador (desktop y móvil) para confirmar proporción y contraste del PNG sobre Obsidian |

### 000. Paleta Obsidian + Electric Blue, sin pitch de 3 actos (ADR #21)

| Campo | Detalle |
|---|---|
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `tsc -b` ✅ · `npm run build` ✅ · `oxlint` sin errores (1 warning `react(refs)` preexistente) · navegador: 0 elementos con color amarillo, divisores idénticos (1 px, 2/3 de ancho, `py-24` en ambas secciones), consola limpia |

```
src/index.css                 — Tokens electric-400/500/600, electric-tint, electric-line, obsidian-850;
                                 utilidades .surface-electric, .badge-electric, .divider-electric; .btn-primary azul + texto blanco
src/components/Features.tsx   — Eliminado el pitch de 3 actos (storyActs) y sus íconos; encabezado → grilla de 6 tarjetas;
                                 nueva línea de acento superior (.divider-electric)
src/components/{Navbar,Hero,Security,Footer}.tsx, App.tsx — Logo, CTAs, highlights, badge, viñetas, íconos, tarjeta
                                 "Blindaje Social", paso activo de la hoja de ruta, punto del footer y glow de fondo en azul
src/components/PhoneSimulator.tsx — CTAs de Billetera en azul con texto blanco; outlines de foco en electric-400
public/favicon.svg            — "V" en #3B82F6
```

| Puntos críticos | |
|---|---|
| Contraste del CTA | ✅ Resuelto: los 5 botones con texto blanco usan `#2563EB` (5,17:1) y hover `#1D4ED8` (aprobado por los fundadores). El logo "V" sigue en `#3B82F6` (glifo grande de marca) |
| Regla de PIN (ADR #20) | Saltar el PIN para contactos agendados contradice PRD §5.2 paso 4 (PIN en todo envío). Revisar con los fundadores |

### 00. Landing (Hero + Pitch Narrativo en 3 Actos) + Regla de velocidad para el PIN (ADR #20)

| Campo | Detalle |
|---|---|
| **Módulo** | Landing (`Hero.tsx`, `Features.tsx`, `Security.tsx`, `Footer.tsx`, `index.html`) y Simulador (`PhoneSimulator.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `npm run build` (`tsc -b` + `vite build`) ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `grep` confirma 0 menciones a `"Pago Móvil"`, `"bolívares"` o `"@usuario"` en los componentes de la landing |

**Archivos modificados**

```
src/components/Hero.tsx           — Nuevo H1 ("Envía dinero a tus amigos al instante y sin comisiones." con "al instante" en Yellow Sun),
                                    nuevo subtítulo, eliminado botón secundario ("Probar demo") dejando solo "Únete a la Beta →",
                                    y lista de 3 beneficios cortos debajo del CTA
src/components/Features.tsx       — Integrado el nuevo Pitch Narrativo en 3 actos (Acto 1: El problema, Acto 2: La fricción, Acto 3: La solución con gancho)
                                    y actualizadas las tarjetas de características sin menciones a "Pago Móvil", "bolívares" ni "@usuario"
src/components/Security.tsx       — Ajustada la tarjeta de PIN ("PIN Inteligente y Hasheado") para reflejar envío rápido a amigos agendados y PIN para nuevos destinatarios/retiros
src/components/Footer.tsx         — Ajustado roadmap sin mención a moneda específica
index.html                        — Meta description alineada con el nuevo copy del Hero
src/components/PhoneSimulator.tsx — Regla de velocidad para el PIN: `isSavedFriend(draft.recipient)` permite enviar directo sin PIN a amigos agendados (`CONTACTS`),
                                    solicitando el PIN de 6 dígitos únicamente para destinatarios no agendados (`@luisa`, `@jose`, `@valentina`) y retiros
.ai/ARCHITECTURE.md               — Documentada la regla de velocidad del PIN y registrado ADR #20
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Prompt de auditoría actualizado para ADR #20
```

| Decisiones técnicas | |
|---|---|
| Copy limpio en la landing | Se eliminó cualquier mención a `"Pago Móvil"`, `"bolívares"`, `"@usuario"`, `"billetera dual"` o `"PIN"` en el Hero y en el pitch narrativo de 3 actos |
| Regla de velocidad del PIN | En `PhoneSimulator.tsx`, `const requiresPin = draft.mode === 'send' && !isSavedFriend(draft.recipient)`. Los 5 contactos de `CONTACTS` envían directo (600 ms → comprobante); los usuarios del directorio general (`@luisa`, `@jose`, `@valentina`) piden el PIN de 6 dígitos |
| Indicador en el buscador | En `RecipientPicker`, cada resultado muestra `Amigo agendado` o `No agendado · pide PIN` para que quien pruebe la demo entienda por qué se salta o se solicita el PIN |

| Puntos críticos / Riesgos | |
|---|---|
| Actualización pendiente del PRD | Tal como se indicó en la solicitud, el `.ai/PRD.md` (§5.1 y §5.2 paso 4) se actualizará en un paso posterior para formalizar la regla de velocidad del PIN en amigos agendados |

---

### 0. Simulador: saldo referencial en USD (tasa BCV) + Calculadora BCV bimodal (ADR #19)

| Campo | Detalle |
|---|---|
| **Módulo** | Simulador (`src/components/PhoneSimulator.tsx`) — solo este componente |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `npm run build` (`tsc -b` + `vite build`) ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` idénticas a las de `HEAD` (sin advertencias nuevas) |

**Archivos modificados**

```
src/components/PhoneSimulator.tsx — BCV_RATE (fuente única de la tasa demo), helpers bsToUsdMinor/usdToBsMinor/formatUsdRef,
                                    línea "≈ $X USD · Ref. BCV" bajo el saldo de la tarjeta Billetera, vista bimodal
                                    (BcvCalculator ↔ SplitBillPanel con etiqueta "Fase 2"), icono Calculator en la barra inferior
.ai/ARCHITECTURE.md               — §4 (estética del simulador) y ADR #19
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Nueva auditoría activa (ADR #19)
```

| Decisiones técnicas | |
|---|---|
| Tasa BCV | `BCV_RATE = 236_45` (Bs. céntimos por 1 USD). El umbral de cuatro ojos ahora se **deriva** de ella (`FOUR_EYES_THRESHOLD_USD_MINOR = 50_00` → Bs. 11.822,50), así cambiar la tasa mantiene coherente RN-17 |
| Aritmética | Solo enteros: `bsToUsdMinor = floor(bs × 100 / BCV_RATE)`, `usdToBsMinor = floor(usd × BCV_RATE / 100)`. Redondeo hacia abajo para no sobrestimar la referencia |
| Referencia en la tarjeta | Derivada en cada render de `deriveBalances(ledger)`, así que se actualiza sola tras P2P, recargas aprobadas, retiros, etc. Respeta "ocultar saldos" |
| Calculadora BCV | Pestaña por defecto. Entrada en Bs o USD (toggle + botón central `ArrowUpDown`), resultado "Equivale a", aviso "Solo referencia · no convierte tu saldo". Botón `Enviar Bs. X` lleva el monto **en Bs** al flujo de Enviar (si se tecleó en USD, envía su equivalente en Bs). No crea asientos ni toca saldos |
| Dividir Cuenta | Misma interfaz y lógica, extraída a `SplitBillPanel`, con etiqueta "Fase 2" (PRD §2.2) |
| Navegación | Barra inferior → Billetera abre la Calculadora; el atajo "Dividir" del Home abre directamente Dividir Cuenta (`walletTab`) |

| Puntos críticos / Riesgos | |
|---|---|
| ADR #17 vs. ADR #19 | El ADR #17 decía "no mencionar dólares" por petición de los fundadores. Este cambio lo revierte **solo en el simulador** por alineación con el PRD (RN-02). Los textos de la landing siguen sin USD: pendiente para la siguiente tarea |
| Tasa ilustrativa | `BCV_RATE` es fija en la demo; en producción vendrá de la última `BcvRate` (RN-03) |
| No revisado en navegador | Solo verificado por build + lint en esta sesión |

---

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
| 2026-11-18 | Antigravity (Claude Opus 5.5) | Simulador: referencia USD a tasa BCV + Calculadora BCV bimodal (ADR #19) | ✅ Lista para revisión |
| 2026-11-18 | Antigravity | Landing (Hero + Pitch Narrativo en 3 Actos) + Regla de velocidad para el PIN en `PhoneSimulator.tsx` (ADR #20) | ✅ Lista para revisión |
| 2026-11-18 | Claude (Opus 5.5) | Paleta Obsidian + Electric Blue y retiro del pitch de 3 actos (ADR #21) | ✅ Lista para revisión |
| 2026-11-20 | Antigravity | Integración de logotipo y favicons oficiales (`index.html`, `Navbar`, `Footer`, `PhoneSimulator`) | ✅ Lista para revisión |
