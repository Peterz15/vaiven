# Prompt de Auditoría — Vaivén

> **Instrucciones:** Copiar el prompt de la sección activa y pegarlo en una sesión de auditoría externa (Claude, Gemini, ChatGPT) junto con los archivos relevantes.

---

## Auditoría Activa: Demo y landing solo en Bs + paleta Obsidian + `schema.prisma` (ADR #15–#18)

```
Actúa como Auditor Senior de Código Fintech (React 19 + TypeScript estricto + Tailwind v4 + Prisma 6/PostgreSQL). Revisa los cambios recientes de "Vaivén", una PWA de pagos P2P sociales para Venezuela.

CONTEXTO:
- El MVP es SOLO en Bolívares (PRD RN-01). La landing y la demo no deben mencionar USD, dólares, USDT ni billetera dual.
- Reglas de negocio: el saldo nunca se edita a mano (el ledger es la fuente de verdad; `Account.balanceMinor` lo escribe solo ledger-service y tiene CHECK >= 0); asientos inmutables; el muro NUNCA muestra monto ni moneda; idempotencyKey obligatoria; regla de 4 ojos para recargas y retiros > $50 a tasa BCV (en la demo: Bs. 11.822,50).
- Paleta oficial (ADR #15): Obsidian Black #09090B, Cool White #F3F4F6, Yellow Sun #FFC01A. Texto ≥ 4,5:1.

ARCHIVOS A REVISAR:
[Pegar: src/components/PhoneSimulator.tsx, Hero.tsx, Features.tsx, Security.tsx, Footer.tsx, src/index.css, backend/prisma/schema.prisma, backend/prisma/constraints.sql, .ai/PRD.md, .ai/ARCHITECTURE.md]

REVISA ESPECÍFICAMENTE:
1. Restos de multimoneda: ¿queda alguna mención visible o lógica de USD/USDT/dual? ¿`CurrencyCode = 'BS'` deja ramas muertas?
2. Mini-ledger de la demo: saldo derivado, rechazo de saldo negativo, idempotencia por clave repetida, reserva de retiros, liquidación idempotente de pendientes (settleActivity) y regla de 4 ojos en recargas y retiros.
3. Muro social: ¿algún camino (incluidos Split Bill y Cobro QR) filtra monto o moneda?
4. Contraste y accesibilidad: texto por debajo de 4,5:1 (zinc-500 en cualquier fondo, zinc-400 sobre claro), roles ARIA de tabs y diálogos, foco visible.
5. schema.prisma + constraints.sql: ¿el CHECK `kind <> 'USER' OR balanceMinor >= 0` cubre todos los casos? ¿Los triggers append-only impiden UPDATE/DELETE en LedgerEntry y AuditLog? ¿`@@unique([userId, currency])` con userId nulo para cuentas de sistema se comporta como se espera en PostgreSQL? ¿Faltan índices para la bandeja FIFO o la conciliación? ¿`FundingApproval` impide que el mismo operador apruebe dos veces?
6. Cumplimiento de PRD.md y ARCHITECTURE.md: señala divergencias (p. ej. Split Bill y Cobro QR en la demo, que el PRD deja fuera del MVP).

FORMATO: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia — Archivo:Línea — Problema — Solución concreta (con código cuando sea posible).
```
