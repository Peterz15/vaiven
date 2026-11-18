# GEMINI.md — Guía Maestra de Comportamiento del Proyecto Vaivén

> Este archivo define las reglas obligatorias que todo agente AI (Gemini, Claude, Cursor AI) debe seguir al trabajar en este repositorio.

---

## 1. Regla de Inicio (OBLIGATORIA)

**Antes de escribir, modificar o sugerir cualquier línea de código:**

1. Leer completo → [`.ai/PRD.md`](.ai/PRD.md) (requisitos de producto — fuente de verdad de negocio)
2. Leer completo → [`.ai/ARCHITECTURE.md`](.ai/ARCHITECTURE.md)
3. Leer completo → [`.ai/HANDOFF.md`](.ai/HANDOFF.md)

No generar código sin haber procesado los tres archivos. En reglas de negocio, el PRD prevalece sobre ARCHITECTURE. Si hay conflicto entre tu conocimiento general y lo que dicen estos documentos, **los documentos ganan**.

---

## 2. Estándares de Código

### Convenciones

| Regla | Detalle |
|---|---|
| **Idioma del código** | Inglés (variables, funciones, tipos, comentarios técnicos). Español solo en strings de UI visibles al usuario y en documentación `.md`. |
| **Naming** | `camelCase` para variables/funciones, `PascalCase` para tipos/componentes React, `UPPER_SNAKE_CASE` para constantes y enums. |
| **Archivos** | `kebab-case.ts` para módulos, `PascalCase.tsx` para componentes React. |
| **Imports** | Absolutos desde alias `@/` cuando existan; relativos solo dentro del mismo módulo/feature. |
| **Tipos** | TypeScript estricto (`strict: true`). No `any`. Preferir `unknown` + type guard. |
| **Montos financieros** | Siempre enteros en la unidad mínima (céntimos). Nunca `float`/`number` con decimales para dinero. |

### Stack (no desviarse)

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons
- **Backend:** Node.js + Express + TypeScript
- **Base de Datos:** PostgreSQL + Prisma ORM (transacciones serializables)
- **Monorepo futuro:** Frontend en `/frontend`, Backend en `/backend`

### Calidad

- Validar **todas** las entradas del usuario (zod o similar).
- Manejar errores de forma **explícita** — nunca swallow silencioso.
- Verificar que el código **compile y funcione** (`tsc --noEmit` + `npm run build`) antes de declarar la tarea como terminada.
- Cada función que toque dinero debe ser **idempotente** (vía `idempotencyKey`).

---

## 3. Reglas de Negocio Críticas

Estas reglas son **inquebrantables** — si una solución las viola, la solución está mal:

1. **El saldo NUNCA se edita manualmente.** La fuente de verdad son los asientos inmutables (`LedgerEntry`). El saldo materializado `Account.balanceMinor` solo lo escribe `ledger-service`, en la misma transacción que inserta los asientos, y se concilia contra el ledger.
2. **Cada transacción genera débito(s) y crédito(s) cuya suma por moneda es estrictamente CERO.**
3. **Saldos negativos están prohibidos** — restricción a nivel de base de datos.
4. **El muro social NUNCA muestra montos ni moneda** — bajo ninguna configuración de visibilidad.
5. **Toda petición que mueve dinero requiere `idempotencyKey`** para evitar dobles cobros.
6. **Regla de "cuatro ojos":** recargas y retiros de hasta $50 (equivalente a tasa BCV) requieren 1 operador; los de más de $50 requieren 2 operadores distintos o 1 administrador.
7. **Las referencias de recarga duplicadas se rechazan automáticamente** (`UNIQUE` banco + fecha + últimos 6 dígitos).
8. **MVP solo en Bolívares.** El USD es solo una referencia a tasa BCV: no hay saldos en USD ni conversión hasta la Fase 2.

---

## 4. Regla de Cierre (OBLIGATORIA tras cada tarea)

Al terminar cualquier funcionalidad, fix o cambio significativo, ejecutar **los 3 pasos en orden**:

### Paso 1 — Actualizar `.ai/HANDOFF.md`

Mover la tarea a "✅ Listo para Revisión" con:
- Módulo / feature afectado
- Rama de Git (si aplica)
- Archivos creados o modificados (con rutas)
- Decisiones técnicas tomadas
- Puntos críticos o riesgos conocidos

### Paso 2 — Redactar prompt de auditoría en `.ai/CLAUDE_REQUEST.md`

Escribir un prompt técnico **autocontenido** listo para copiar y pegar en una sesión de auditoría externa (Claude, Gemini, etc.) que pida:
- Revisar seguridad y vulnerabilidades
- Validar concurrencia y condiciones de carrera
- Verificar casos borde
- Confirmar cumplimiento de `ARCHITECTURE.md`
- Dar soluciones accionables (no solo señalar problemas)

### Paso 3 — Actualizar `.ai/ARCHITECTURE.md` si es necesario

Si se agregaron:
- Nuevas tablas o campos en el schema
- Nuevos endpoints
- Nuevas reglas de negocio permanentes
- Cambios en la estructura del proyecto

→ Reflejarlos en `ARCHITECTURE.md` para que el próximo agente tenga contexto actualizado.

---

## 5. Anti-patrones (NO hacer)

- ❌ No inventar endpoints o tablas que no estén en `ARCHITECTURE.md` sin actualizarlo.
- ❌ No usar `float` / `double` / `Decimal` para montos financieros.
- ❌ No exponer saldos, montos ni moneda en el muro social.
- ❌ No actualizar `balanceMinor` fuera de `ledger-service` ni sin insertar los `LedgerEntry` correspondientes en la misma transacción.
- ❌ No commitear secrets, API keys ni variables de entorno al repo.
- ❌ No ignorar errores de TypeScript ni usar `@ts-ignore` / `as any`.
- ❌ No saltar la regla de cierre (Handoff + Audit Prompt + Architecture update).
