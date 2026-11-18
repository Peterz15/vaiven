# Prompt de Auditoría — Vaivén

> **Instrucciones:** Copiar el prompt de la sección activa y pegarlo en una sesión de auditoría externa (Claude, Gemini, ChatGPT) junto con los archivos relevantes.

---

## Auditoría Activa: Refactorización Bimodal en `PhoneSimulator.tsx` — Calculadora BCV ↔ Dividir Cuenta (Fase 0 · ADR #8)

```
Actúa como un Auditor Senior de Ingeniería Frontend Fintech (React 19 + TypeScript estricto + Tailwind CSS v4) y Arquitecto de Producto. Revisa la refactorización bimodal aplicada a `PhoneSimulator.tsx` para la landing page de "Vaivén" (billetera dual P2P USD/Bs en Venezuela).

CONTEXTO DEL CAMBIO (ADR #8):
1. **Eliminación completa de la conversión interna de divisas:**
   - Vaivén no prestará servicio de cambio interno de divisas. Se eliminó todo el estado y flujo de conversión de saldos, conservando intacto el header superior de tarjetas duales (`Dólares` / `Bolívares`) en `WalletScreen`.
2. **Nueva Vista Bimodal Interactiva (`WalletScreen`):**
   - Segmented Control tipo iOS (`bimodalTab`: `'calculadora' | 'split'`) con iconos `ArrowLeftRight` (`Calculadora`) y `Users` (`Dividir Cuenta`).
   - **Tab 1 — `calculadora` (Calculadora de Referencia BCV):**
     - Botón circular central con icono `ArrowUpDown` para alternar la moneda activa (`USD ↔ Bs`).
     - Píldoras de atajo: `$10, $20, $50, Máx` (en USD) o `Bs. 100, Bs. 500, Bs. 1.000, Máx` (en Bs).
     - Tarjeta inferior con título `"Equivale a"` y conversión informativa en tiempo real a tasa BCV (`1 USD = Bs. 236,45`), comisión `"Gratis (Informativa)"`.
     - Botón de acción en Yellow Sun (`bg-sun-500 text-navy-900`): **`Usar este monto`**, que precarga el monto en la vista de envío P2P (`SendScreen`).
   - **Tab 2 — `split` (Dividir Cuenta / Split Bill):**
     - Estado `splitCount` con píldoras **`Entre 2`**, **`Entre 3`**, **`Entre 4`** y **`Personalizado`** (stepper interactivo).
     - Botón circular central con icono `Divide`.
     - Tarjeta inferior `"Monto por persona"` calculada en céntimos enteros (`Math.floor(amountMinor / splitCount)`).
     - Botón de acción en Yellow Sun: **`Solicitar a amigos`**, que ejecuta un estado de carga de `600ms`, crea la solicitud P2P en *Mis Movimientos* y muestra la alerta `"Solicitudes P2P enviadas con éxito"`.

ARCHIVOS A REVISAR:
[Pegar aquí: src/components/PhoneSimulator.tsx, src/index.css]

REVISA ESPECÍFICAMENTE:

1. **Eliminación de Conversión Interna y Reglas de Negocio (`ARCHITECTURE.md`):**
   - ¿Queda algún rastro de asientos contables de conversión interna de divisas que alteren los saldos de `LedgerEntry[]`?
   - ¿Se mantienen las 7 reglas inquebrantables (saldos derivados de `LedgerEntry[]`, montos en céntimos enteros sin floats, prohibición de saldos negativos, muro social sin montos ni moneda, `idempotencyKey` obligatoria, regla de 4 ojos en retiros y rechazo de referencias bancarias duplicadas)?

2. **Exactitud Aritmética y Casos Borde en la Vista Bimodal:**
   - ¿Qué ocurre en `split` si el monto es `0`, muy pequeño (ej. `$0.01` entre 4) o si el usuario alterna entre píldoras (`Entre 2/3/4` y `Personalizado`) o cambia de moneda en las tarjetas superiores?
   - ¿El botón `Usar este monto` transfiere sin pérdida de precisión el monto en céntimos hacia `SendScreen`?

3. **UI/UX, Contraste y Concurrencia:**
   - ¿El botón CTA Yellow Sun (`bg-sun-500`) utiliza texto oscuro (`text-navy-900`) cumpliendo el contraste WCAG AAA?
   - ¿Están protegidos los timers de `600ms` con `useSafeTimeouts` y `bankRef` frente a clics repetidos o desmontaje del componente?

FORMATO DE RESPUESTA:
Para cada hallazgo, indica:
- 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia
- Función y línea aproximada
- Explicación técnica del problema o caso borde
- Solución accionable con el bloque de código exacto de reemplazo.
```
