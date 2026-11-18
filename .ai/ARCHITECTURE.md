# Arquitectura de Vaivén — Documento Maestro

> **Última actualización:** 2026-11-17 — Vista Bimodal en Simulador: Calculadora BCV ↔ Dividir Cuenta (ADR #8)
> **Responsable:** Equipo Vaivén (4 desarrolladores)

---

## 1. Visión del Producto

**Lema:** *"Pago Móvil, pero con dólares y con tus amigos."*

**Problema:** En Venezuela, el Pago Móvil tradicional mueve Bolívares entre bancos pero no permite resguardar ni transferir dólares digitales de forma simple y social. Vaivén ofrece una billetera cerrada (*closed-loop*) donde los usuarios manejan ambos saldos y se envían dinero al instante por `@usuario` con **0% de comisión P2P**.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Notas |
|---|---|---|
| **Frontend (PWA)** | React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Lucide Icons | Optimizado para redes móviles lentas. Service Worker nunca cachea datos financieros. Preparado para Capacitor (`.apk`/`.aab`/iOS) en fases futuras. |
| **Backend (API)** | Node.js + Express + TypeScript | Monolito modular por dominios: Auth/KYC, Pagos, Ledger, Recargas/Retiros, Muro Social, Notificaciones. |
| **Base de Datos** | PostgreSQL + Prisma ORM | Transacciones serializables, bloqueos de fila (`SELECT ... FOR UPDATE`). |
| **Validación** | Zod | Todas las entradas del usuario se validan con schemas Zod. |
| **Auth (Fase 2)** | OTP por teléfono + PIN transaccional 6 dígitos (bcrypt/argon2) | |

### Convenciones de Código

| Regla | Ejemplo |
|---|---|
| Variables / funciones | `camelCase` → `calculateBalance`, `userId` |
| Tipos / Interfaces / Componentes React | `PascalCase` → `LedgerEntry`, `WalletScreen` |
| Constantes / Enums | `UPPER_SNAKE_CASE` → `MAX_WITHDRAWAL_AMOUNT`, `TransactionType.P2P_TRANSFER` |
| Archivos TS/JS | `kebab-case.ts` → `ledger-service.ts`, `rate-quote.ts` |
| Archivos React | `PascalCase.tsx` → `PhoneSimulator.tsx`, `Hero.tsx` |
| Idioma del código | Inglés (español solo en strings visibles al usuario) |
| Montos financieros | Enteros en unidad mínima (céntimos). `1450_00` = Bs 1,450.00 |

---

## 3. Estructura del Proyecto

```
vaiven-prototipo/
├── GEMINI.md                          ← Reglas maestras para agentes AI
├── .ai/
│   ├── ARCHITECTURE.md                ← ESTE ARCHIVO
│   ├── HANDOFF.md                     ← Estado y relevo entre sesiones
│   └── CLAUDE_REQUEST.md              ← Prompts de auditoría
├── .cursor/
│   └── rules/
│       └── workflow.mdc               ← Regla auto-inyectada en Cursor
│
├── ── Frontend (Fase 0: Landing) ─────
├── index.html
├── vite.config.ts
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                      ← @theme Tailwind v4 (paleta custom)
    └── components/
        ├── Navbar.tsx
        ├── Hero.tsx
        ├── PhoneSimulator.tsx         ← ⭐ Simulador interactivo (wallet/send/wall)
        ├── Features.tsx
        ├── Security.tsx
        └── Footer.tsx
```

### Estructura futura (a partir de Fase 1)

```
vaiven-prototipo/
├── frontend/                          ← PWA React (se migra src/ actual)
│   ├── src/
│   │   ├── features/
│   │   │   ├── wallet/
│   │   │   ├── send/
│   │   │   ├── social-wall/
│   │   │   └── auth/
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   └── ...
│   └── ...
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── accounts/
│       │   ├── payments/
│       │   ├── ledger/
│       │   ├── funding/
│       │   ├── social/
│       │   └── admin/
│       ├── shared/
│       │   ├── middleware/
│       │   ├── errors/
│       │   └── utils/
│       └── server.ts
└── ...
```

---

## 4. Identidad Visual — Paleta de Colores Oficial

| Token CSS (Tailwind @theme) | Hex | Uso |
|---|---|---|
| `--color-navy-950` | `#0B1120` | Fondo del teléfono, footer |
| `--color-navy-900` | `#111827` | **★ Midnight Navy — Fondo principal de la app** |
| `--color-navy-800` | `#1F2937` | Superficies elevadas / tarjetas |
| `--color-navy-700` | `#374151` | Bordes, divisores |
| `--color-navy-600` | `#4B5563` | Hover de superficies |
| `--color-cloud-50` | `#F9FAFB` | Superficies claras |
| `--color-cloud-100` | `#F3F4F6` | **★ Cool White — Texto principal / tarjetas claras** |
| `--color-cloud-300` | `#D1D5DB` | Texto en tarjetas |
| `--color-cloud-400` | `#9CA3AF` | Texto secundario (mínimo permitido sobre navy, 7.0:1 WCAG AAA) |
| `--color-sun-300` | `#FFD866` | Hover suave / outline de foco |
| `--color-sun-400` | `#FFCB3D` | Hover del CTA primario |
| `--color-sun-500` | `#FFC01A` | **★ Yellow Sun — CTAs principales, highlights, @usuario** |
| `--color-sun-600` | `#E6A800` | Estado pressed del CTA |
| `--color-success` | `#34D399` | Semántico: créditos / éxito |
| `--color-danger` | `#F87171` | Semántico: débitos / error |

### Superficies y Utilidades de UI

- **Surface:** `bg-navy-800/70 border border-white/[0.08] rounded-2xl` (clase `.surface`)
- **Surface Raised:** `bg-navy-800 border border-white/[0.12] rounded-2xl shadow-lg shadow-black/30` (clase `.surface-raised`)
- **Surface Sun:** `bg-sun-500/[0.08] border border-sun-500/25 rounded-2xl` (clase `.surface-sun`)
- **Botón Primario:** `bg-sun-500 text-navy-900 font-bold hover:bg-sun-400` (clase `.btn-primary`)
- **Botón Secundario:** `border border-cloud-100/20 text-cloud-100 hover:bg-white/[0.06]` (clase `.btn-secondary`)

### Estética del Simulador Interactivo (`PhoneSimulator.tsx` — Monochrome Edition)

Para lograr diferenciación visual y protagonismo del producto dentro de la landing page (sin usar azul corporativo), el simulador del teléfono opera bajo una estética **Monocromática de Alto Contraste (Obsidian Black & Pure White)**:

- **Obsidian Black (`#09090B`)** + superficies elevadas `#18181B` / bordes `zinc-800` para el header del Home, envío P2P, comprobante digital y header fijo de Billetera Dual.
- **Pure White (`#FFFFFF`, `rounded-t-[32px]`)** para la hoja inferior de acciones rápidas, actividad reciente / muro social, herramienta bimodal (Calculadora de Referencia BCV ↔ Dividir Cuenta) y bottom sheets.
- **Yellow Sun (`#FFC01A`, `bg-sun-500 text-navy-900`)** para el CTA principal de la vista bimodal (`Usar este monto` / `Solicitar a amigos`).
- **Acento semántico puntual:** Verde esmeralda `#10B981` exclusivamente para montos acreditados positivos (`+$XX.XX`) en *Mis Movimientos*, y rojo (`red-400`/`red-500`) para alertas de saldo insuficiente o likes en el muro.
- **Sin conversión interna de divisas:** El simulador no ejecuta swaps internos de saldo; la vista de Billetera Dual ofrece una **Calculadora de Referencia BCV** informativa (que permite llevar el monto calculado al flujo de envío P2P) y la herramienta **Dividir Cuenta (Split Bill)** con envío de solicitudes P2P.
- **Mini-Ledger en memoria:** El estado del simulador cumple las 7 reglas de negocio de Vaivén (saldos derivados de `LedgerEntry[]` en céntimos enteros, `idempotencyKey` en cada operación, rechazo de referencias bancarias duplicadas, reserva inmediata en retiros con umbral de Supervisor de 4 ojos, y `WallPost` tipado sin montos ni moneda).

---

## 5. Schema de Base de Datos (Prisma — Fase 1)

> ⚠️ Este schema se implementará en Fase 1 (Sprint 1). Aquí se documenta el diseño aprobado.

### Tablas Core

```prisma
model User {
  id              String    @id @default(cuid())
  phone           String    @unique          // E.164 format: +58412...
  username        String    @unique          // @usuario (lowercase, alphanum + underscore)
  displayName     String
  pinHash         String                     // bcrypt/argon2 hash del PIN de 6 dígitos
  role            UserRole  @default(USER)
  kycStatus       KycStatus @default(PENDING)
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  accounts        Account[]
  sentTransactions     Transaction[] @relation("sender")
  receivedTransactions Transaction[] @relation("receiver")
  fundingRequests FundingRequest[]
  auditLogs       AuditLog[]
}

model Account {
  id        String    @id @default(cuid())
  userId    String
  currency  Currency                         // BS | USD
  // ⚠️ NO hay campo "balance" — se calcula de LedgerEntry
  isActive  Boolean   @default(true)
  createdAt DateTime  @default(now())

  user          User          @relation(fields: [userId], references: [id])
  debitEntries  LedgerEntry[] @relation("debitAccount")
  creditEntries LedgerEntry[] @relation("creditAccount")

  @@unique([userId, currency])
}

model Transaction {
  id              String            @id @default(cuid())
  idempotencyKey  String            @unique     // Clave de idempotencia obligatoria
  type            TransactionType               // P2P_TRANSFER | CONVERSION | DEPOSIT | WITHDRAWAL
  status          TransactionStatus @default(PENDING)
  senderId        String?
  receiverId      String?
  currency        Currency?                     // Moneda principal de la transacción
  amountMinor     BigInt                        // Monto en unidad mínima (céntimos)
  note            String?                       // Nota visible en el muro (sin monto)
  emoji           String?
  visibility      Visibility        @default(FRIENDS)
  metadata        Json?                         // Datos extra (tasa, spread, etc.)
  createdAt       DateTime          @default(now())
  completedAt     DateTime?

  sender    User?         @relation("sender", fields: [senderId], references: [id])
  receiver  User?         @relation("receiver", fields: [receiverId], references: [id])
  entries   LedgerEntry[]
}

model LedgerEntry {
  id              String   @id @default(cuid())
  transactionId   String
  debitAccountId  String                       // Cuenta que PIERDE dinero
  creditAccountId String                       // Cuenta que GANA dinero
  currency        Currency
  amountMinor     BigInt                       // Siempre positivo
  createdAt       DateTime @default(now())

  transaction   Transaction @relation(fields: [transactionId], references: [id])
  debitAccount  Account     @relation("debitAccount", fields: [debitAccountId], references: [id])
  creditAccount Account     @relation("creditAccount", fields: [creditAccountId], references: [id])

  @@index([debitAccountId])
  @@index([creditAccountId])
  @@index([transactionId])
}

model RateQuote {
  id            String   @id @default(cuid())
  sourceCurrency Currency
  targetCurrency Currency
  rateNumerator   BigInt                       // Tasa como fracción entera
  rateDenominator BigInt
  spreadBps     Int                            // Spread en basis points
  expiresAt     DateTime                       // Ventana de congelación
  usedByTxId    String?  @unique              // Si ya se usó, referencia a Transaction
  createdAt     DateTime @default(now())
}

model FundingRequest {
  id              String        @id @default(cuid())
  userId          String
  type            FundingType                  // DEPOSIT | WITHDRAWAL
  method          FundingMethod                // PAGO_MOVIL | USDT_TRANSFER
  status          FundingStatus @default(PENDING)
  currency        Currency
  amountMinor     BigInt
  reference       String?       @unique       // Nro. referencia (rechazar duplicados)
  proofUrl        String?                      // URL del comprobante
  withdrawalSpeed WithdrawalSpeed?             // STANDARD | EXPRESS
  feeBps          Int?                         // Comisión en basis points
  reviewedBy      String?                      // ID del Operador/Supervisor
  reviewedAt      DateTime?
  createdAt       DateTime      @default(now())

  user User @relation(fields: [userId], references: [id])

  @@index([reference])
  @@index([userId, status])
}

model AuditLog {
  id        String   @id @default(cuid())
  userId    String?
  action    String                             // LOGIN, P2P_SEND, WITHDRAWAL_APPROVE, etc.
  resource  String?                            // Tabla/entidad afectada
  resourceId String?
  metadata  Json?                              // Detalles del evento
  ip        String?
  userAgent String?
  createdAt DateTime @default(now())

  user User? @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([action])
  @@index([createdAt])
}

// ── Enums ──────────────────────────────

enum UserRole {
  USER
  OPERATOR
  SUPERVISOR
  ADMIN
}

enum KycStatus {
  PENDING
  SUBMITTED
  APPROVED
  REJECTED
}

enum Currency {
  BS
  USD
}

enum TransactionType {
  P2P_TRANSFER
  CONVERSION
  DEPOSIT
  WITHDRAWAL
}

enum TransactionStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REVERSED
}

enum Visibility {
  PUBLIC
  FRIENDS
  PRIVATE
}

enum FundingType {
  DEPOSIT
  WITHDRAWAL
}

enum FundingMethod {
  PAGO_MOVIL
  USDT_TRANSFER
  BANK_TRANSFER
}

enum FundingStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}

enum WithdrawalSpeed {
  STANDARD
  EXPRESS
}
```

### Reglas de Integridad (constraints en DB)

1. **Saldo derivado:** No existe columna `balance`. Se calcula con:
   ```sql
   SELECT COALESCE(SUM(credit), 0) - COALESCE(SUM(debit), 0)
   FROM ledger_entries WHERE account_id = ?
   ```
2. **Suma cero:** Para cada `Transaction`, la suma de `amountMinor` de débitos = suma de créditos, por moneda.
3. **Sin negativos:** Check constraint o validación pre-insert que el saldo resultante ≥ 0.
4. **Idempotencia:** `idempotencyKey` es `UNIQUE` — peticiones duplicadas retornan el resultado original sin re-ejecutar.
5. **Referencias únicas:** `FundingRequest.reference` es `UNIQUE` — rechaza comprobantes duplicados.

---

## 6. Reglas de Negocio

### A. Billetera Dual

- Cada usuario tiene exactamente **2 cuentas**: una `BS` y una `USD`.
- Los envíos P2P se realizan en la moneda elegida, sin conversión implícita.
- La conversión atómica Bs ↔ USD usa `RateQuote` con tasa congelada (ventana corta antes de confirmar).

### B. Libro Mayor (Double-Entry Ledger)

- **Regla de Oro:** Saldo = `Σ créditos - Σ débitos` de `LedgerEntry`. Nunca se edita manualmente.
- Cada transacción genera ≥1 débito y ≥1 crédito cuya suma por moneda = **0**.
- Los `LedgerEntry` son **inmutables** — nunca se actualizan ni eliminan.
- Para reversiones se crean asientos inversos (nunca se borra el original).

### C. On-Ramp / Off-Ramp

- **Recargas:** Usuario hace Pago Móvil / USDT a cuenta recaudadora → sube referencia + comprobante → Operador aprueba → saldo se acredita.
- **Retiros:**
  - Estándar: gratuito.
  - Exprés: comisión 1%–1.5%.
  - El saldo se **reserva** (debita a cuenta de retiros pendientes) al solicitar.
  - Si monto > umbral → requiere aprobación de **Supervisor** (regla de cuatro ojos).

### D. Muro Social Blindado

- **NUNCA** muestra montos ni moneda. Solo: quién → quién + nota + emoji + reacciones.
- Visibilidad por defecto: `FRIENDS`. Configurable a `PRIVATE` o `PUBLIC`.
- Una vez publicada, la visibilidad solo puede hacerse **más restrictiva**, nunca más pública.
- Anti-enumeración: búsqueda solo por `@usuario` exacto. Sin listados públicos.
- Feature flag independiente: desactivar muro no afecta pagos.

### E. Monetización

| Fuente | Fase | Detalle |
|---|---|---|
| Spread cambiario | 1 | Diferencial en conversiones Bs ↔ USD |
| Retiro Exprés | 1 | 1%–1.5% del monto |
| Cuentas B2B | 2 | Comisión a comercios |
| QR Cobros | 2 | Fee por cobro con QR |
| Split Bill | 2 | Feature premium |

---

## 7. Roadmap

| Fase | Sprint | Estado | Entregable |
|---|---|---|---|
| **0** | Pre-dev | ✅ Completada | Landing page + simulador interactivo |
| **1** | S1 | 🔜 Siguiente | Schema Prisma, motor ledger, tests suma-cero + idempotencia |
| **2** | S2–S3 | ⏳ | Auth OTP, PIN, P2P, conversión, panel admin, conciliación |
| **3** | S3–S4 | ⏳ | Frontend PWA completa, billetera, comprobantes, muro social |
| **4** | S5 | ⏳ | Hardening, seguridad, beta cerrada 50–100 usuarios |

---

## 8. Decisiones Técnicas (ADR Log)

| # | Fecha | Decisión | Razón |
|---|---|---|---|
| 1 | 2026-11-13 | Tailwind v4 con `@tailwindcss/vite` plugin | Setup más limpio, `@theme` en CSS, sin `tailwind.config.js` |
| 2 | 2026-11-13 | Montos como `BigInt` en Prisma (no `Int`) | Soportar montos grandes en Bolívares sin overflow |
| 3 | 2026-11-13 | Paleta definida en CSS `@theme` | Consistencia entre landing y futura PWA |
| 4 | 2026-11-13 | `LedgerEntry` sin campo `type` (debit/credit) | Se usan dos FK (`debitAccountId`, `creditAccountId`) — más explícito |
| 5 | 2026-11-13 | Landing page en raíz del proyecto | Se migrará a `/frontend` en Fase 1 cuando se cree el monorepo |
| 6 | 2026-11-17 | Migración a paleta oficial (Midnight Navy `#111827`, Cool White `#F3F4F6`, Yellow Sun `#FFC01A`) | Reemplaza Petróleo/Menta/Dorado según `.ai/AUDIT_LANDING_DEMO.md` §2.3 para cumplir contraste WCAG AAA y unificar la marca |
| 7 | 2026-11-17 | `PhoneSimulator.tsx` Monochrome Edition (`#09090B` / `#FFFFFF`) con Mini-Ledger derivado | Diferenciación total frente a Airtm/Venmo (cero azul corporativo), 4 vistas interactivas completas y cumplimiento estricto de las 7 reglas de negocio en la demo para inversores |
| 8 | 2026-11-17 | Eliminación del cambio interno de divisas en `PhoneSimulator.tsx` y reemplazo por Vista Bimodal (`Calculadora BCV` ↔ `Dividir Cuenta / Split Bill`) | Vaivén no prestará servicio de conversión interna; se reutiliza el header de tarjetas duales y el contenedor blanco inferior con un Segmented Control y CTA en Yellow Sun |
