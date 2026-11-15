# Prompt de Auditoría — Vaivén

> **Instrucciones:** Copiar el prompt de la sección activa y pegarlo en una sesión de auditoría externa (Claude, Gemini, ChatGPT) junto con los archivos relevantes.

---

## Auditoría Activa: Fase 0 — Landing Page + Simulador UI

```
Actúa como un Auditor Senior de Código Fintech. Revisa el siguiente código de una landing page con simulador interactivo para "Vaivén", una PWA fintech P2P para Venezuela.

CONTEXTO DEL PROYECTO:
- Stack: React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Lucide Icons
- Billetera dual (Bolívares + USD), libro mayor de doble entrada, muro social que NUNCA muestra montos
- Fase actual: Landing page de pre-lanzamiento con simulador de la app embebido en mockup de teléfono

ARCHIVOS A REVISAR:
[Pegar aquí los archivos: App.tsx, PhoneSimulator.tsx, Hero.tsx, Features.tsx, Security.tsx, Navbar.tsx, Footer.tsx, index.css]

REVISA ESPECÍFICAMENTE:

1. **Seguridad de la UI:**
   - ¿Hay algún lugar donde se filtren montos, saldos o moneda en el componente del muro social?
   - ¿Los datos simulados podrían confundir al usuario haciéndole creer que son reales?

2. **Calidad de código:**
   - ¿Hay memory leaks (event listeners, timers sin cleanup)?
   - ¿Los estados de React están bien manejados (race conditions en el flujo send → success → wall)?
   - ¿Hay componentes que se renderizan innecesariamente?

3. **Accesibilidad:**
   - ¿Los contrastes de color cumplen WCAG AA sobre el fondo oscuro?
   - ¿Los botones interactivos tienen labels accesibles?
   - ¿La navegación por teclado funciona en el simulador?

4. **Performance:**
   - ¿Las animaciones CSS causan layout thrashing?
   - ¿El Google Fonts @import bloquea el render?
   - ¿El bundle size es razonable para una landing fintech?

5. **Cumplimiento de ARCHITECTURE.md:**
   - ¿La paleta de colores está correctamente aplicada?
   - ¿Las convenciones de naming se respetan?
   - ¿La regla "montos ocultos en el muro" se cumple en todos los caminos del código?

FORMATO DE RESPUESTA:
Para cada hallazgo, indica:
- 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia
- Archivo y línea aproximada
- Descripción del problema
- Solución concreta (código corregido cuando sea posible)
```

---

## Plantilla para Futuras Auditorías

```
Actúa como un Auditor Senior de Código Fintech. Revisa el siguiente código del módulo [NOMBRE_MÓDULO] de "Vaivén", una PWA fintech P2P para Venezuela.

CONTEXTO:
- Stack: [STACK RELEVANTE]
- Reglas de negocio clave: El saldo se deriva de LedgerEntry (nunca se edita). Cada transacción genera asientos de suma cero. El muro NUNCA muestra montos. Toda operación financiera requiere idempotencyKey. PIN hasheado con bcrypt/argon2.

ARCHIVOS:
[PEGAR ARCHIVOS]

REVISA:
1. Seguridad (inyección, auth bypass, data exposure, race conditions)
2. Concurrencia (deadlocks, double-spend, transactions serializables)
3. Casos borde (saldo = 0, monto = 0, moneda mixta, timeout mid-transaction)
4. Cumplimiento de ARCHITECTURE.md (reglas de negocio, naming, schema)
5. Tests faltantes o insuficientes

FORMATO: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia — Archivo:Línea — Problema — Solución concreta.
```
