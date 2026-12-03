# Arquitectura de Vaivén — Documento Maestro

> **Última actualización:** 2026-12-03 — Retiro de la muestra del muro social en landing y refuerzo de Beta cerrada en `Features` y `Security` (ADR #22 rev. 2). Anterior: 2026-11-20 — Integración de logotipo y favicons oficiales (`logo-vaiven.png`, `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-512x512.png`). Anterior: 2026-11-18 — Paleta Obsidian + Electric Blue (ADR #21), Simulador: referencia USD a tasa BCV y Calculadora BCV bimodal (ADR #19), alineación con el PRD (ADR #6–#14), paleta Obsidian (ADR #15), demo solo en Bs (ADR #16–#17), `schema.prisma` (ADR #18)
> **Responsable:** Equipo Vaivén (4 desarrolladores)
>
> **Jerarquía de fuentes:** en reglas de producto y de negocio manda el **PRD**. Este documento traduce el PRD a decisiones técnicas (stack, schema, constraints). Si encuentras una contradicción entre ambos, el PRD gana: corrige este archivo y registra el cambio en un ADR (§8).

---

## 1. Visión del Producto

Vaivén redefine los pagos entre amigos en Venezuela al fusionar transferencias P2P gratuitas e instantáneas con un feed social interactivo, creando una experiencia financiera fluida, segura y con privacidad absoluta de los montos.

**MVP (Fase 1):** billetera cerrada (*closed-loop*) en **Bolívares (Bs)**. Los usuarios se envían dinero al instante por `@usuario` con **0% de comisión P2P**. Recargan y retiran por Pago Móvil, con validación manual de operadores. El equivalente en USD se muestra **solo como referencia**, a la tasa oficial del BCV.

**Lema actual de la landing:** *"Pago Móvil, pero al instante y con tus amigos."* (sustituye al anterior, que mencionaba dólares). La landing y la demo no mencionan USD, dólares ni billetera dual.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Notas |
|---|---|---|
| **Frontend (PWA)** | React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Lucide Icons | Optimizado para redes móviles lentas. Genera la `Idempotency-Key` (UUID) de cada envío. Notificaciones push. El Service Worker nunca cachea datos financieros. Preparado para Capacitor (`.apk`/`.aab`/iOS) en fases futuras. |
| **Backend (API)** | Node.js + Express + TypeScript | Monolito modular por dominios: Auth/KYC, Pagos, Ledger, Fondeo (recargas/retiros), Muro Social, Notificaciones, Backoffice. |
| **Base de Datos** | PostgreSQL + Prisma ORM | Operaciones atómicas con `prisma.$transaction`, bloqueo de fila (`SELECT … FOR UPDATE`) y restricciones `CHECK`/`UNIQUE` en la base de datos. |
| **Validación** | Zod | Todas las entradas del usuario se validan con schemas Zod. |
| **Auth** | OTP de 6 dígitos por SMS/WhatsApp + PIN transaccional de 6 dígitos | Usuarios finales **sin contraseña**. PIN y credenciales del backoffice hasheados con **Argon2id** (salt único). |
| **Cifrado** | TLS 1.3 en tránsito. Cifrado a nivel de columna en reposo. | Cédula y teléfono cifrados (`pgcrypto` o cifrado en la aplicación) + *blind index* (HMAC) para poder buscarlos. |
| **Logs** | Pino | Logs estructurados en JSON. La auditoría de negocio va en la tabla `AuditLog`. |

### Convenciones de Código

| Regla | Ejemplo |
|---|---|
| Variables / funciones | `camelCase` → `calculateBalance`, `userId` |
| Tipos / Interfaces / Componentes React | `PascalCase` → `LedgerEntry`, `WalletScreen` |
| Constantes / Enums | `UPPER_SNAKE_CASE` → `FOUR_EYES_THRESHOLD_USD_MINOR`, `TransactionType.P2P_TRANSFER` |
| Archivos TS/JS | `kebab-case.ts` → `ledger-service.ts`, `bcv-rate.ts` |
| Archivos React | `PascalCase.tsx` → `PhoneSimulator.tsx`, `Hero.tsx` |
| Idioma del código | Inglés (español solo en strings visibles al usuario) |
| Montos financieros | Enteros en unidad mínima (céntimos). `1450_00` = Bs 1.450,00 |

---

## 3. Estructura del Proyecto

```
vaiven-prototipo/
├── GEMINI.md                          ← Reglas maestras para agentes AI
├── .ai/
│   ├── PRD.md                         ← Requisitos de producto (fuente de verdad de negocio)
│   ├── PRD_QA_BASE.md                 ← Q&A de los cofundadores revisado (origen del PRD)
│   ├── ARCHITECTURE.md                ← ESTE ARCHIVO
│   ├── HANDOFF.md                     ← Estado y relevo entre sesiones
│   ├── AUDIT_LANDING_DEMO.md          ← Auditoría de la landing y la demo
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
├── .claude/launch.json               ← Dev server para previsualizar (npm run dev)
├── backend/
│   ├── .env.example                   ← DATABASE_URL de ejemplo
│   └── prisma/
│       ├── schema.prisma              ← ⭐ Schema del MVP (§5), validado con `prisma validate`
│       └── constraints.sql            ← CHECK + triggers de inmutabilidad (se pegan en la 1.ª migración)
├── public/
│   ├── favicon.ico
│   ├── favicon-32x32.png
│   ├── apple-touch-icon.png
│   ├── icon-512x512.png
│   └── _redirects                     ← Redirect de vaiven-11y.pages.dev → vaiven.io (Cloudflare Pages)
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                      ← @theme Tailwind v4 (paleta custom)
    ├── assets/
    │   └── images/
    │       └── logo-vaiven.png        ← Logotipo oficial (Navbar, Footer, PhoneSimulator)
    ├── lib/
    │   └── money.ts                   ← Helpers de dinero compartidos (enteros, BCV_RATE)
    ├── hooks/
    │   └── use-scroll-spy.ts          ← Scroll spy (IntersectionObserver) para Navbar
    └── components/
        ├── ui/
        │   ├── Button.tsx             ← Botón base (primary/ghost)
        │   └── Skeleton.tsx           ← Placeholder de carga
        ├── Navbar.tsx
        ├── Hero.tsx
        ├── BetaModal.tsx              ← Sheet móvil / modal desktop de Beta cerrada (empty/loading/error/success)
        ├── PhoneSimulator.tsx         ← ⭐ Simulador interactivo (wallet/send/wall)
        ├── Features.tsx               ← 3 capítulos editoriales (#instantaneo, #sin-comision, #muro) + CTA Beta cerrada
        ├── ChapterVignettes.tsx       ← SpeedVignette, FeeVignette, PrivacyVignette (sin muestra del muro)
        ├── Security.tsx               ← Índice editorial + cita destacada + CTA secundario Beta cerrada
        └── Footer.tsx                 ← CTA de cierre + línea de tiempo
```

**Hosting actual:** Cloudflare Pages. Dominio de producción: `vaiven.io`.

### Estructura futura (a partir de Fase 1)

```
vaiven-prototipo/
├── frontend/                          ← PWA React (se migra src/ actual)
│   ├── src/
│   │   ├── features/
│   │   │   ├── wallet/
│   │   │   ├── send/
│   │   │   ├── funding/               ← Recargas y retiros
│   │   │   ├── social-wall/
│   │   │   └── auth/
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   └── ...
│   └── ...
├── backoffice/                        ← Panel de operadores (puede vivir dentro de frontend/ como ruta protegida)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma              ← Ya existe (ADR #18)
│   │   ├── constraints.sql            ← Ya existe
│   │   └── migrations/                ← Se generan en Sprint 1 e incluyen constraints.sql
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── accounts/
│       │   ├── payments/
│       │   ├── ledger/
│       │   ├── funding/
│       │   ├── rates/                 ← Tasa BCV de referencia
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

## 4. Identidad Visual — Paleta Oficial (ADR #21)

Aprobada por los fundadores el 2026-11-18: **Obsidian + Cool White + Electric Blue**, aplicada en toda la landing y en la demo. Sustituye por completo al Yellow Sun (ADR #15). Los tokens viven en `src/index.css` (`@theme`).

| Token CSS (Tailwind @theme) | Hex | Uso |
|---|---|---|
| `--color-obsidian-950` | `#040405` | Footer, overlays |
| `--color-obsidian-900` | `#09090B` | **★ Obsidian Black — fondo principal (landing + teléfono)** |
| `--color-obsidian-850` | `#111114` | Tarjetas oscuras (`.surface`) |
| `--color-obsidian-800` | `#18181B` | Superficies elevadas / hover de tarjetas |
| `--color-obsidian-700` | `#27272A` | Bordes sutiles, divisores |
| `--color-obsidian-600` | `#3F3F46` | Hover de superficies |
| `--color-cloud-50` | `#F9FAFB` | Superficies claras |
| `--color-cloud-100` | `#F3F4F6` | **★ Cool White — texto principal sobre oscuro y hojas claras del teléfono** |
| `--color-cloud-300` | `#D1D5DB` | Texto en tarjetas |
| `--color-cloud-400` | `#9CA3AF` | Texto secundario (7,8:1 sobre Obsidian) |
| `--color-electric-400` | `#60A5FA` | Texto destacado sobre oscuro (7,8:1), outline de foco |
| `--color-electric-500` | `#3B82F6` | **★ Electric Blue — CTAs, logo, íconos, viñetas, divisores** |
| `--color-electric-600` | `#2563EB` | **Fondo de botones con texto blanco** (5,17:1) / hover del acento |
| `--color-electric-700` | `#1D4ED8` | Hover / activo de botones (6,7:1) |
| `--color-electric-tint` | `rgb(59 130 246 / 0.12)` | Fondo suave de badges e íconos |
| `--color-electric-line` | `rgb(59 130 246 / 0.25)` | Borde de badges y líneas divisorias |
| `--color-success` | `#34D399` | Semántico: créditos / éxito |
| `--color-danger` | `#F87171` | Semántico: error |

**Reglas de uso**

- Electric Blue es escaso: 1 CTA primario por vista, logo, íconos y highlights. Texto destacado sobre fondo oscuro en `electric-400` (no `500`).
- Botones con texto blanco: fondo `electric-600` (`#2563EB`, 5,17:1 ✅ AA) y hover `electric-700` (`#1D4ED8`). **Nunca** texto blanco sobre `#3B82F6` (3,68:1). `#3B82F6` queda para logo, íconos, viñetas y divisores.
- Neutrales: la escala `zinc` de Tailwind es la familia de Obsidian (`zinc-950` = `#09090B`) y se usa para grises intermedios.
- Contraste mínimo 4,5:1 para texto: sobre Obsidian usar `zinc-400`/`cloud-400` o más claro; sobre Cool White usar `zinc-600` o más oscuro. **`zinc-500` no pasa en ninguno de los dos fondos.**
- Las monedas no se distinguen por color (solo hay Bs en el MVP).

### Superficies y utilidades

- `.surface` (`obsidian-850` + borde `obsidian-700`) · `.surface-raised` · `.surface-electric` (tint + line) · `.badge-electric` · `.divider-electric` (línea de acento entre secciones) · `.btn-primary` (`#2563EB` + texto blanco, hover `#1D4ED8`) · `.btn-secondary` · `.text-muted` · `.text-highlight` (`electric-400`).

### Estética del simulador (`PhoneSimulator.tsx` — Obsidian Edition)

- Cabeceras, envío P2P, PIN y comprobante en **Obsidian** (`obsidian-900` / `obsidian-800`, bordes `zinc-800`).
- Hojas inferiores (acciones rápidas, actividad, muro, Calculadora BCV / Dividir Cuenta, bottom sheets) en **Cool White** (`cloud-100`), con tarjetas internas en blanco puro.
- CTAs de la vista Billetera (`Enviar Bs. X` y `Solicitar a amigos`) en `#2563EB` con texto blanco (hover `#1D4ED8`). El resto del teléfono es monocromo.
- **Solo Bolívares (ADR #19):** un único saldo en Bs, sin selector de moneda, sin conversión y sin recargas/retiros en USDT. Retiros gratis, sin opción Exprés. El USD aparece **solo como referencia BCV** (RN-02): línea `≈ $X USD · Ref. BCV` bajo el saldo de la tarjeta de Billetera y **Calculadora BCV** informativa (Bs ↔ USD) que puede llevar el monto en Bs al flujo de Enviar. La tasa demo vive en la constante `BCV_RATE` (Bs. céntimos por 1 USD) y de ella se deriva el umbral de cuatro ojos.
- La segunda pestaña de la barra inferior (icono `Calculator`) abre la vista Billetera con un selector bimodal: **Calculadora BCV** (por defecto) ↔ **Dividir Cuenta** (con etiqueta "Fase 2", PRD §2.2). El atajo "Dividir" del Home abre directamente la pestaña de Dividir Cuenta.
- **Mini-ledger en memoria:** saldos derivados de `LedgerEntry[]` en céntimos, `idempotencyKey` por operación, rechazo de referencias duplicadas, reserva inmediata de retiros, regla de cuatro ojos para recargas **y** retiros por encima del equivalente BCV de $50 (Bs. 11.822,50 a la tasa demo) y `WallPost` sin montos ni moneda.
- **Regla de velocidad para el PIN en la demo (ADR #20):** los envíos P2P a contactos agendados en la lista de amigos (`CONTACTS`) se ejecutan al instante sin pedir el PIN de 6 dígitos; el PIN se solicita únicamente para destinatarios no agendados (ej. `@luisa`, `@jose`, `@valentina`) y para retiros.

---

## 5. Schema de Base de Datos (Prisma — Fase 1)

> ✅ Implementado en [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma) (validado con `prisma validate`, Prisma 6.19). El bloque de abajo es su copia de referencia: si cambias uno, cambia el otro.
> Prisma no soporta restricciones `CHECK` ni `UNIQUE` parciales en el schema: se crean con **SQL manual dentro de la migración**. Ese SQL está en [`backend/prisma/constraints.sql`](../backend/prisma/constraints.sql) (copia abajo, en "Constraints en SQL").

### Tablas Core

```prisma
model User {
  id                String     @id @default(cuid())
  username          String     @unique // @usuario (lowercase, alphanum + underscore)
  displayName       String // Se muestra con apellidos ocultos en la búsqueda P2P
  phoneEncrypted    Bytes // E.164 cifrado (+58412...)
  phoneHash         String     @unique // Blind index (HMAC) para login y búsqueda interna
  cedulaEncrypted   Bytes // Cédula cifrada
  cedulaHash        String     @unique // Blind index — una cédula por usuario
  pinHash           String // Argon2id del PIN de 6 dígitos
  pinFailedAttempts Int        @default(0) // Se resetea con un PIN correcto
  pinLockedUntil    DateTime? // Bloqueo temporal de 15 min tras 3 fallos
  status            UserStatus @default(ACTIVE) // LOCKED tras 5 fallos → requiere OTP + PIN nuevo
  role              UserRole   @default(USER)
  kycLevel          Int        @default(0) // MVP: Nivel 0 (teléfono + cédula + alias)
  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt

  accounts             Account[]
  sentTransactions     Transaction[]     @relation("sender")
  receivedTransactions Transaction[]     @relation("receiver")
  fundingRequests      FundingRequest[]
  fundingApprovals     FundingApproval[]
  friendshipsA         Friendship[]      @relation("friendA")
  friendshipsB         Friendship[]      @relation("friendB")
  auditLogs            AuditLog[]
}

model Account {
  id           String      @id @default(cuid())
  userId       String? // null para cuentas de sistema
  kind         AccountKind @default(USER)
  currency     Currency    @default(BS)
  balanceMinor BigInt      @default(0) // Saldo MATERIALIZADO. Ver reglas §5 y §6.B.
  // CHECK (balance_minor >= 0) solo en cuentas USER (SQL manual).
  // Lo modifica EXCLUSIVAMENTE ledger-service, en la misma
  // transacción que inserta los LedgerEntry.
  isActive     Boolean     @default(true)
  createdAt    DateTime    @default(now())

  user          User?         @relation(fields: [userId], references: [id])
  debitEntries  LedgerEntry[] @relation("debitAccount")
  creditEntries LedgerEntry[] @relation("creditAccount")

  @@unique([userId, currency])
  @@index([kind, currency])
}

model Transaction {
  id               String            @id @default(cuid())
  idempotencyKey   String            @unique // UUID generado por la PWA (header Idempotency-Key)
  referenceCode    String            @unique // Comprobante visible al usuario, ej. VV-984321
  type             TransactionType // P2P_TRANSFER | DEPOSIT | WITHDRAWAL_HOLD | WITHDRAWAL_SETTLE | WITHDRAWAL_RELEASE | REVERSAL
  status           TransactionStatus @default(PENDING)
  senderId         String?
  receiverId       String?
  currency         Currency          @default(BS)
  amountMinor      BigInt // Monto en céntimos de Bs
  note             String? // Texto + emoji visible en el muro (sin monto)
  visibility       Visibility        @default(FRIENDS)
  fundingRequestId String? // Si la origina una recarga o un retiro
  reversesId       String?           @unique // Si es un REVERSAL, la transacción que revierte
  metadata         Json? // Ej. tasa BCV de referencia mostrada
  createdAt        DateTime          @default(now())
  completedAt      DateTime?

  sender         User?           @relation("sender", fields: [senderId], references: [id])
  receiver       User?           @relation("receiver", fields: [receiverId], references: [id])
  fundingRequest FundingRequest? @relation(fields: [fundingRequestId], references: [id])
  entries        LedgerEntry[]

  @@index([senderId, createdAt])
  @@index([receiverId, createdAt])
}

model LedgerEntry {
  id              String   @id @default(cuid())
  transactionId   String
  debitAccountId  String // Cuenta que PIERDE dinero
  creditAccountId String // Cuenta que GANA dinero
  currency        Currency
  amountMinor     BigInt // Siempre positivo (CHECK > 0, SQL manual)
  createdAt       DateTime @default(now())
  // INMUTABLE: sin UPDATE ni DELETE (trigger o permisos de rol en la BD)

  transaction   Transaction @relation(fields: [transactionId], references: [id])
  debitAccount  Account     @relation("debitAccount", fields: [debitAccountId], references: [id])
  creditAccount Account     @relation("creditAccount", fields: [creditAccountId], references: [id])

  @@index([debitAccountId])
  @@index([creditAccountId])
  @@index([transactionId])
}

model BcvRate {
  id            String   @id @default(cuid())
  bsPerUsdMinor BigInt // Bs por 1 USD, en céntimos (ej. 52_40 = Bs 52,40)
  effectiveAt   DateTime @unique // Fecha/hora en que el BCV publicó la tasa
  createdAt     DateTime @default(now())
  // Solo referencia: equivalencia USD en la UI y umbral de cuatro ojos. NO se usa para convertir saldos.
}

model FundingRequest {
  id                   String           @id @default(cuid())
  userId               String
  type                 FundingType // DEPOSIT | WITHDRAWAL
  method               FundingMethod // PAGO_MOVIL | BANK_TRANSFER
  status               FundingStatus    @default(PENDING)
  currency             Currency         @default(BS)
  amountMinor          BigInt
  amountUsdRefMinor    BigInt // Equivalente USD a tasa BCV al crear (decide la regla de cuatro ojos)
  bcvRateId            String // Tasa usada para amountUsdRefMinor
  requiredApprovals    Int // 1 si ≤ $50, 2 si > $50 (o 1 aprobación de ADMIN)
  // ── Recargas ──
  bankCode             String? // Banco emisor
  transferDate         DateTime?        @db.Date // Fecha del Pago Móvil
  referenceLast6       String? // Últimos 6 dígitos de la referencia
  proofUrl             String? // Capture del comprobante
  // ── Retiros ──
  destinationEncrypted Bytes? // Cuenta bancaria / datos de Pago Móvil de destino (cifrado)
  // ── Resolución ──
  rejectionReason      RejectionReason?
  resolvedAt           DateTime?
  createdAt            DateTime         @default(now())

  user         User              @relation(fields: [userId], references: [id])
  approvals    FundingApproval[]
  transactions Transaction[]

  @@unique([bankCode, transferDate, referenceLast6]) // Anti-duplicados de recargas (PRD RN-14)
  @@index([status, createdAt]) // Bandeja FIFO del backoffice
  @@index([userId, status])
}

model FundingApproval {
  id               String   @id @default(cuid())
  fundingRequestId String
  operatorId       String // User con rol OPERATOR o ADMIN
  createdAt        DateTime @default(now())

  fundingRequest FundingRequest @relation(fields: [fundingRequestId], references: [id])
  operator       User           @relation(fields: [operatorId], references: [id])

  @@unique([fundingRequestId, operatorId]) // Dos aprobaciones deben ser de operadores DISTINTOS
}

model Friendship {
  id        String           @id @default(cuid())
  userAId   String // Siempre userAId < userBId (par canónico)
  userBId   String
  status    FriendshipStatus @default(PENDING)
  createdAt DateTime         @default(now())
  // ⚠️ El flujo de solicitud/aceptación está pendiente de definición (PRD §9, D-03).

  userA User @relation("friendA", fields: [userAId], references: [id])
  userB User @relation("friendB", fields: [userBId], references: [id])

  @@unique([userAId, userBId])
}

model AuditLog {
  id         String   @id @default(cuid())
  actorId    String? // ID del responsable
  action     String // LOGIN, P2P_SEND, APPROVE_FUNDING, PIN_LOCKED, etc.
  resource   String? // Tabla/entidad afectada
  resourceId String?
  before     Json? // Estado antes del cambio
  after      Json? // Estado después del cambio
  ip         String?
  userAgent  String?
  createdAt  DateTime @default(now())
  // INMUTABLE: sin UPDATE ni DELETE

  actor User? @relation(fields: [actorId], references: [id])

  @@index([actorId])
  @@index([action])
  @@index([createdAt])
}

// ── Enums ──────────────────────────────

enum UserRole {
  USER
  OPERATOR
  ADMIN // "Administrador de alto rango": su aprobación sola basta para montos > $50
}

enum UserStatus {
  ACTIVE
  LOCKED // PIN revocado tras 5 fallos
}

enum AccountKind {
  USER
  SYSTEM_FUNDING // Contrapartida de recargas y retiros (dinero real en el banco de la empresa)
  SYSTEM_WITHDRAWAL_HOLD // Retiros reservados "En proceso"
}

enum Currency {
  BS // MVP: única moneda con saldo. USD/USDT → Fase 2.
}

enum TransactionType {
  P2P_TRANSFER
  DEPOSIT
  WITHDRAWAL_HOLD // Usuario → SYSTEM_WITHDRAWAL_HOLD al solicitar
  WITHDRAWAL_SETTLE // SYSTEM_WITHDRAWAL_HOLD → SYSTEM_FUNDING al aprobar
  WITHDRAWAL_RELEASE // SYSTEM_WITHDRAWAL_HOLD → Usuario al rechazar
  REVERSAL
}

enum TransactionStatus {
  PENDING
  COMPLETED
  FAILED
  REVERSED
}

enum Visibility {
  FRIENDS // Por defecto
  PRIVATE
}

enum FundingType {
  DEPOSIT
  WITHDRAWAL
}

enum FundingMethod {
  PAGO_MOVIL
  BANK_TRANSFER
}

enum FundingStatus {
  PENDING // "En proceso"
  APPROVED
  REJECTED
}

enum RejectionReason {
  REFERENCE_NOT_FOUND
  AMOUNT_MISMATCH
  INVALID_PROOF
  DESTINATION_INVALID
  OTHER
}

enum FriendshipStatus {
  PENDING
  ACCEPTED
}
```

> `Friendship`, las cuentas internas (`AccountKind.SYSTEM_*`) y `RejectionReason` fueron **aprobados por los fundadores el 2026-11-17**. El flujo de solicitud/aceptación de amistad sigue pendiente (PRD D-03).

### Constraints en SQL (migración manual)

```sql
-- Saldo nunca negativo en cuentas de usuario (PRD RN-08)
ALTER TABLE "Account"
  ADD CONSTRAINT account_user_balance_non_negative
  CHECK (kind <> 'USER' OR "balanceMinor" >= 0);

-- Montos de asientos siempre positivos
ALTER TABLE "LedgerEntry"
  ADD CONSTRAINT ledger_amount_positive CHECK ("amountMinor" > 0);

-- Un asiento no puede debitar y acreditar la misma cuenta
ALTER TABLE "LedgerEntry"
  ADD CONSTRAINT ledger_distinct_accounts CHECK ("debitAccountId" <> "creditAccountId");

-- Inmutabilidad de LedgerEntry y AuditLog
CREATE FUNCTION forbid_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION '% is append-only', TG_TABLE_NAME; END $$ LANGUAGE plpgsql;
CREATE TRIGGER ledger_entry_immutable BEFORE UPDATE OR DELETE ON "LedgerEntry"
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON "AuditLog"
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
```

### Reglas de Integridad

1. **Fuente de verdad:** el libro mayor (`LedgerEntry`). El saldo de una cuenta *debe* ser igual a:
   ```sql
   SELECT COALESCE(SUM(CASE WHEN "creditAccountId" = :id THEN "amountMinor" END), 0)
        - COALESCE(SUM(CASE WHEN "debitAccountId"  = :id THEN "amountMinor" END), 0)
   FROM "LedgerEntry"
   WHERE "creditAccountId" = :id OR "debitAccountId" = :id;
   ```
2. **Saldo materializado:** `Account.balanceMinor` existe solo para que la BD pueda aplicar `CHECK >= 0` y para lecturas rápidas. Lo modifica **solo** `ledger-service`, dentro del mismo `$transaction` que inserta los asientos, tras un `SELECT … FOR UPDATE` de las cuentas involucradas (en orden de `id` para evitar deadlocks).
3. **Conciliación:** un job periódico compara `balanceMinor` contra la fórmula del punto 1 para todas las cuentas. Cualquier diferencia es un **descuadre contable**, rompe el criterio de éxito del MVP y dispara una alerta.
4. **Suma cero:** cada `LedgerEntry` mueve el mismo monto de una cuenta a otra, así que cada transacción suma cero por moneda por construcción.
5. **Idempotencia:** `Transaction.idempotencyKey` es `UNIQUE`. Una petición repetida devuelve el comprobante original sin re-ejecutar.
6. **Recargas duplicadas:** `UNIQUE (bankCode, transferDate, referenceLast6)` rechaza referencias ya procesadas o pendientes.
7. **Cuatro ojos:** `UNIQUE (fundingRequestId, operatorId)` impide que un mismo operador cuente dos veces.

---

## 6. Reglas de Negocio

> Fuente: [`PRD.md`](PRD.md). Los códigos RN-xx referencian el PRD.

### A. Billetera (RN-01 a RN-04)

- Cada usuario tiene exactamente **1 cuenta `BS`**.
- No hay saldos en USD ni conversión entre monedas en el MVP.
- El equivalente en USD se muestra solo como referencia, usando la última `BcvRate`. La tasa se registra cada vez que cambia la tasa oficial del BCV.

### B. Libro Mayor (RN-05 a RN-09)

- Todo movimiento ocurre dentro de un `prisma.$transaction`: o se completa entero, o no ocurre.
- Los `LedgerEntry` son **inmutables**. Las correcciones se hacen con una transacción `REVERSAL` (asientos inversos); nunca se borra el original.
- Ningún saldo de usuario puede ser negativo: lo garantiza el `CHECK` en la BD, no solo el código.

### C. P2P (RN-10, RN-11)

- Comisión: **0%**.
- Flujo: búsqueda por `@usuario` exacto o lista de amigos → monto + nota + visibilidad → `Idempotency-Key` → PIN → ejecución atómica → comprobante `VV-xxxxxx` + push al receptor.
- La validación de saldo del frontend es preliminar; la autoridad es el backend (y el `CHECK` de la BD).
- Objetivo de latencia: **< 300 ms** (forma de medición pendiente, PRD D-01).

### D. Recargas y Retiros (RN-14 a RN-17)

- **Recarga:** el usuario registra banco, monto, fecha, referencia y capture → `FundingRequest(PENDING)` → aprobación → `DEPOSIT` (`SYSTEM_FUNDING` → usuario).
- **Retiro:** el usuario indica el destino bancario/Pago Móvil y el monto, y firma con PIN → `WITHDRAWAL_HOLD` inmediato (usuario → `SYSTEM_WITHDRAWAL_HOLD`) → aprobado: `WITHDRAWAL_SETTLE`; rechazado: `WITHDRAWAL_RELEASE`.
- No hay retiros a wallets cripto ni Retiro Exprés en el MVP.
- **Regla de Cuatro Ojos:** el equivalente USD a tasa BCV (al crear la solicitud) decide cuántas aprobaciones hacen falta:
  - **≤ $50:** 1 operador.
  - **> $50:** 2 operadores distintos, o 1 `ADMIN`.

  El tratamiento del monto exacto de $50 está pendiente de confirmación (PRD D-05).
- **Backoffice:** bandeja FIFO en tiempo real, visor de comprobantes, y botones Aprobar/Rechazar (con motivo) que ejecutan la transacción atómica.
- **SLA:** < 10 min promedio. Meta interna (TAT): < 5 min.

### E. Muro Social Blindado (RN-12, RN-13)

- `GET /api/feed` devuelve **solo** `senderAlias`, `receiverAlias`, `note`, `timestamp`. Se implementa con `select` explícito en Prisma, nunca `include` ni objetos completos. Los campos `amountMinor` y `currency` no salen del servidor bajo ninguna configuración.
- Visibilidad por transacción, elegida antes de firmar:
  - **`FRIENDS`** (por defecto): visible solo para amigos mutuos del emisor y del receptor (interpretación pendiente, PRD D-02).
  - **`PRIVATE`**: solo en el historial del emisor y del receptor.
- No existe visibilidad pública en el MVP.

### F. Seguridad

- **PIN:** Argon2id.
  - 3 fallos → `pinLockedUntil = now + 15 min`.
  - 5 fallos consecutivos → `status = LOCKED`, PIN revocado. Para recuperar la cuenta: OTP + PIN nuevo.
- **Anti-enumeración:** nunca responder "usuario no encontrado". Respuestas neutras y rate limiting por IP en búsqueda y auth. No se busca por teléfono ni por cédula.
- **Auditoría:** toda acción de backoffice y todo evento de seguridad se escribe en `AuditLog`, con `before`/`after`.

### G. Monetización

| Fuente | Fase | Detalle |
|---|---|---|
| — | 1 | El PRD del MVP no define fuentes de ingreso: P2P 0% comisión, sin conversión, sin Retiro Exprés. |
| Spread cambiario | 2 | Requiere billetera en moneda extranjera. |
| Retiro Exprés | 2+ | 1%–1.5% del monto (propuesta previa, fuera del PRD del MVP). |
| Cuentas B2B / QR Cobros | 2 | Interfaz de cobro para comercios aliados. |
| Split Bill | 2 | Postergado por el PRD. |

---

## 7. Roadmap

| Fase | Sprint | Estado | Entregable |
|---|---|---|---|
| **0** | Pre-dev | ✅ Completada | Landing page + simulador interactivo |
| **1** | S1 | 🔜 Siguiente | ~~Schema Prisma + constraints SQL~~ (✅ listo), primera migración, motor ledger, conciliación, tests (suma cero, sin negativos, idempotencia, concurrencia) |
| **1** | S2–S3 | ⏳ | Auth OTP + PIN (Argon2id, bloqueos), P2P, fondeo (recargas/retiros), backoffice con cuatro ojos, tasa BCV |
| **1** | S3–S4 | ⏳ | PWA completa: billetera Bs, envío, comprobantes, muro social, amistades |
| **1** | S5 | ⏳ | Hardening, seguridad, beta cerrada (círculos de confianza de los fundadores) |
| **2** | — | ⏳ | Split Bill, Bóvedas, on/off-ramp automatizado (C2P, cripto), QR para comercios, billetera USD/USDT |

---

## 8. Decisiones Técnicas (ADR Log)

| # | Fecha | Decisión | Razón |
|---|---|---|---|
| 1 | 2026-11-13 | Tailwind v4 con `@tailwindcss/vite` plugin | Setup más limpio, `@theme` en CSS, sin `tailwind.config.js` |
| 2 | 2026-11-13 | Montos como `BigInt` en Prisma (no `Int`) | Soportar montos grandes en Bolívares sin overflow |
| 3 | 2026-11-13 | Paleta definida en CSS `@theme` | Consistencia entre landing y futura PWA |
| 4 | 2026-11-13 | `LedgerEntry` sin campo `type` (debit/credit) | Se usan dos FK (`debitAccountId`, `creditAccountId`) — más explícito |
| 5 | 2026-11-13 | Landing page en raíz del proyecto | Se migrará a `/frontend` en Fase 1 cuando se cree el monorepo |
| 6 | 2026-11-17 | El PRD (`.ai/PRD.md`) es la fuente de verdad de negocio | Evitar divergencias entre documentos; ARCHITECTURE traduce el PRD a técnica |
| 7 | 2026-11-17 | MVP solo en Bs; USD solo como referencia BCV. Se eliminan `Currency.USD`, `RateQuote` y `CONVERSION` | PRD §2 / RN-01–RN-04 |
| 8 | 2026-11-17 | Saldo materializado `Account.balanceMinor` con `CHECK >= 0`, escrito solo por `ledger-service` y conciliado contra el ledger | Un `CHECK` de PostgreSQL no puede validar una suma de otras filas; el PRD exige que la BD impida saldos negativos (RN-08) |
| 9 | 2026-11-17 | Cuentas de sistema (`SYSTEM_FUNDING`, `SYSTEM_WITHDRAWAL_HOLD`) como contrapartida de recargas y retiros | Mantener la doble entrada en el on/off-ramp y reservar el saldo de los retiros en proceso |
| 10 | 2026-11-17 | Cuatro ojos para recargas **y** retiros, umbral $50 (equivalente BCV), tabla `FundingApproval` | PRD RN-17. Sustituye la regla anterior de "Supervisor solo para retiros" y elimina el rol `SUPERVISOR` |
| 11 | 2026-11-17 | Clave anti-duplicados de recargas: `(bankCode, transferDate, referenceLast6)` | PRD RN-14. Sustituye a `reference @unique` |
| 12 | 2026-11-17 | Visibilidad solo `FRIENDS` / `PRIVATE`; se añade la tabla `Friendship` | PRD §6. Sin `PUBLIC` en el MVP |
| 13 | 2026-11-17 | Teléfono y cédula cifrados + *blind index* HMAC | PRD §7.2: cifrado en reposo y búsqueda sin descifrar |
| 14 | 2026-11-17 | Argon2id para el PIN; Pino para los logs | PRD §7.1 y §7.6 |
| 15 | 2026-11-17 | **Paleta oficial: Obsidian Black `#09090B` + Cool White `#F3F4F6` + Yellow Sun `#FFC01A`** en todo el frontend. Tokens `obsidian-*` sustituyen a `navy-*` | Aprobada por los fundadores. Unifica landing y simulador sobre una sola base (antes: Midnight Navy en la landing y `#09090B` solo en el teléfono). Supera los ADR de paleta de Antigravity (navy, 2026-11-17) |
| 16 | 2026-11-17 | Simulador "Monochrome Edition" con mini-ledger derivado (Antigravity), ahora con Cool White en las hojas claras y Yellow Sun en el CTA | 4 vistas interactivas que respetan las reglas de negocio en la demo |
| 17 | 2026-11-17 | La demo y la landing **solo en Bs**: se eliminan las tarjetas duales, el selector USD/Bs, la Calculadora de referencia BCV, las recargas/retiros en USDT y el **Retiro Exprés** (los retiros son gratis, con tiempo estimado < 10 min según el SLA del PRD). Se conserva *Dividir Cuenta* | Petición de los fundadores (no mencionar dólares/USD/billetera dual). Sustituye a la "Vista Bimodal" de Antigravity. *Split Bill* sigue siendo Fase 2 en el PRD pero se mantiene en la demo por decisión de los fundadores |
| 18 | 2026-11-17 | Se crea `backend/prisma/schema.prisma` + `constraints.sql` con `Friendship`, cuentas internas del sistema y `RejectionReason` | Aprobado por los fundadores. Adelanta el primer entregable del Sprint 1 |
| 19 | 2026-11-18 | **Simulador:** vuelve el USD **solo como referencia BCV** (RN-02): equivalente `≈ $X USD · Ref. BCV` bajo el saldo de Billetera y **Calculadora BCV** informativa en una vista bimodal con *Dividir Cuenta* (etiquetada "Fase 2"). Constante `BCV_RATE` como fuente única de la tasa demo; el umbral de cuatro ojos se deriva de ella. Icono de la pestaña: `Calculator`. Sigue sin haber saldo USD, envíos USD ni conversión (RN-01, RN-04) | Petición explícita alineada con el PRD (RN-01, RN-02, RN-04), que prevalece. Revierte parcialmente el ADR #17 **solo en el simulador**; los textos de la landing no se tocan en este paso |
| 20 | 2026-11-18 | **Landing + Simulador:** nuevo copy del Hero (H1 directo, subtítulo sin tecnicismos, único CTA `"Únete a la Beta →"` + 3 beneficios), pitch narrativo en 3 actos en `Features.tsx`, eliminación de toda mención a `"Pago Móvil"` en la landing y **regla de velocidad del PIN en `PhoneSimulator.tsx`** (envío directo sin PIN a amigos agendados; PIN de 6 dígitos solo para destinatarios no agendados y retiros) | Priorizar conversión, claridad narrativa y velocidad de pago entre amigos; el PRD se actualizará posteriormente para reflejar la regla de velocidad del PIN |
| 21 | 2026-11-18 | **Paleta Obsidian + Electric Blue** (`#3B82F6` / hover `#2563EB` / texto `#60A5FA`) sustituye por completo al Yellow Sun en landing y demo; botones en `#2563EB` (hover `#1D4ED8`) para cumplir AA con texto blanco; tokens `electric-*`, tarjetas `#111114`. Se quita el pitch de 3 actos y se añade la línea de acento sobre Características (`.divider-electric`, misma que Seguridad) | Petición de los fundadores. Supera la parte de acento del ADR #15 |
| 22 | 2026-12-03 | **Landing editorial (Beta cerrada):** se eliminan las grillas de tarjetas iguales y toda muestra del muro social fuera de la demo (`PhoneSimulator`). Hero en grilla de 12 columnas con propuestas de valor integradas; Features → 3 capítulos numerados (`PrivacyVignette` sin feed de ejemplo) + banda de cierre con CTA `"Únete a la Beta"`; Security → índice editorial con enfoque de Beta cerrada + CTA secundario (`ghost`); Footer → CTA + línea de tiempo. Helpers de dinero en `src/lib/money.ts`; componentes base en `src/components/ui/` | Petición de los fundadores (quitar aspecto de plantilla, reservar el muro para la demo y conectar Características/Seguridad con la Beta cerrada). Paleta del ADR #21 sin cambios |
