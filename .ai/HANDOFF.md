# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-11-17
> **Actualizado por:** Antigravity — Refactorización Bimodal en `PhoneSimulator.tsx` (Calculadora BCV ↔ Dividir Cuenta · ADR #8)

---

## ✅ Listo para Revisión

### Refactorización Bimodal en `PhoneSimulator.tsx` (Calculadora ↔ Dividir Cuenta — Fase 0)

| Campo | Detalle |
|---|---|
| **Módulo** | Landing Page / Simulador Interactivo (`PhoneSimulator.tsx`) |
| **Rama** | `develop` |
| **Fecha** | 2026-11-17 |
| **Archivos modificados** | |

```
src/components/PhoneSimulator.tsx  — Eliminado por completo el flujo de conversión interna de divisas y reemplazado en WalletScreen por la Vista Bimodal Interactiva (Segmented Control: Calculadora de Referencia BCV ↔ Dividir Cuenta / Split Bill) conservando intactas las tarjetas duales superiores (Dólares / Bolívares); icono de la barra de navegación inferior actualizado a Calculator para reflejar con precisión la vista bimodal
.ai/ARCHITECTURE.md                — Actualizada la sección §4 y registrado ADR #8 (Vista Bimodal sin conversión interna)
.ai/HANDOFF.md                     — Este archivo
.ai/CLAUDE_REQUEST.md              — Prompt de auditoría actualizado para la refactorización bimodal en `PhoneSimulator.tsx`
```

| Decisiones técnicas | |
|---|---|
| Eliminación total del cambio interno | Se removieron `handleExchange`, `QUOTE_TTL_SECONDS`, `EXCHANGE_PRESETS`, el tipo `exchange` de `ActivityKind` y el asiento seed de conversión, manteniendo el saldo inicial exacto (`$245.50` / `Bs. 18.430,00`) mediante movimientos P2P |
| Segmented Control iOS (`bimodalTab`) | Implementado `const [bimodalTab, setBimodalTab] = useState<'calculadora' | 'split'>('calculadora')` con iconos `ArrowLeftRight` (`Calculadora`) y `Users` (`Dividir Cuenta`) y transiciones suaves (`transition-all duration-300`, `animate-vv-pop`) |
| Modo 1: Calculadora de Referencia (`calculadora`) | Conserva las tarjetas duales fijas arriba, botón circular central con `ArrowUpDown`, píldoras `$10, $20, $50, Máx` (USD) o `Bs. 100, Bs. 500, Bs. 1.000, Máx` (Bs), tarjeta inferior `"Equivale a"` a tasa BCV (`1 USD = Bs. 236,45`), comisión `"Gratis (Informativa)"` y CTA en Yellow Sun **`Usar este monto`** que abre el flujo de envío P2P con el monto y moneda precargados |
| Modo 2: Dividir Cuenta / Split Bill (`split`) | Estado `const [splitCount, setSplitCount] = useState(1)` con píldoras **`Entre 2`**, **`Entre 3`**, **`Entre 4`** y **`Personalizado`** (con stepper `−/+` para 2–20 personas), botón circular central con icono `Divide`, tarjeta inferior `"Monto por persona"` en enteros (`Math.floor(amountMinor / splitCount)`) y CTA en Yellow Sun **`Solicitar a amigos`** con carga de `600ms`, registro en *Mis Movimientos* y alerta `"Solicitudes P2P enviadas con éxito"` |

| Puntos críticos / Riesgos conocidos | |
|---|---|
| `node_modules` multiplataforma | El directorio `node_modules` del repositorio contiene binarios opcionales de Windows (`win32-x64`); en macOS (`darwin-arm64`) se requiere `npm install` con red para ejecutar `tsc -b` y `vite build` |

---

## 🔨 En Progreso

*(Nada en progreso actualmente)*

---

## 📋 Backlog Inmediato (Siguiente Tarea)

### ⭐ Pendientes de Producto / Landing (`.ai/AUDIT_LANDING_DEMO.md`)

1. **C3 / Q7** — Ajustar copy comercial y textos según validación legal/fundadores.
2. **C2** — Conectar CTAs "Únete a la Beta" a formulario real cuando se defina proveedor.

### Fase 1, Sprint 1 — Backend Core + Ledger Engine

1. **Inicializar backend:** Crear `/backend` con Node.js + Express + TypeScript + Prisma + PostgreSQL.
2. **Motor del Libro Mayor (`ledger-service.ts`):** Transferencias P2P y saldo derivado con transacciones serializables.
3. **Tests unitarios obligatorios:** Suma cero, idempotencia, sin saldos negativos, concurrencia.

---

## 📝 Historial de Handoffs

| Fecha | Agente | Tarea | Estado |
|---|---|---|---|
| 2026-11-13 | Antigravity (Gemini) | Fase 0: Landing Page + Simulador | ✅ Completada |
| 2026-11-15 | Antigravity (Gemini) | Setup infraestructura AI (.ai/, GEMINI.md, .cursor/) | ✅ Completada |
| 2026-11-16 | Claude (Opus 5.5) | Auditoría integral Landing + Demo → `.ai/AUDIT_LANDING_DEMO.md` | ✅ Completada |
| 2026-11-17 | Antigravity (Gemini) | Migración visual a paleta oficial (Navy / Cool White / Yellow Sun) + mejoras UI | ✅ Completada |
| 2026-11-17 | Antigravity | `PhoneSimulator.tsx` Monochrome Edition + Mini-Ledger interactivo (ADR #7) | ✅ Completada |
| 2026-11-17 | Antigravity | Refactorización Bimodal en `PhoneSimulator.tsx` (Calculadora BCV ↔ Dividir Cuenta · ADR #8) | ✅ Completada |
