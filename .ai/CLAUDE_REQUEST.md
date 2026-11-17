# Prompt de Auditoría — Vaivén

> **Instrucciones:** Copiar el prompt de la sección activa y pegarlo en una sesión de auditoría externa (Claude, Gemini, ChatGPT) junto con los archivos relevantes.

---

## Auditoría Activa: Migración Visual y Paleta Oficial (Fase 0)

```
Actúa como un Auditor Senior de Diseño UI/UX y Frontend Fintech. Revisa la migración visual aplicada a la landing page y simulador interactivo de "Vaivén" (PWA fintech P2P para Venezuela).

CONTEXTO DEL CAMBIO:
- Se aplicaron las recomendaciones visuales, de UI, accesibilidad y la paleta de colores oficial definidas en `.ai/AUDIT_LANDING_DEMO.md` (§1.3, §2.3), manteniendo intacta la lógica del programa.
- Paleta oficial obligatoria:
  - Midnight Navy: `#111827` (`--color-navy-900`, fondos principales) y `#0B1120` (`--color-navy-950`)
  - Cool White: `#F3F4F6` (`--color-cloud-100`, textos principales) y `#9CA3AF` (`--color-cloud-400`, texto secundario mínimo 7.0:1)
  - Yellow Sun: `#FFC01A` (`--color-sun-500`, botones primarios, highlights, `@usuario`)
  - Semánticos: `#34D399` (`--color-success`) y `#F87171` (`--color-danger`)

ARCHIVOS A REVISAR:
[Pegar aquí: index.html, public/favicon.svg, src/index.css, src/App.tsx, src/components/Navbar.tsx, src/components/Hero.tsx, src/components/Features.tsx, src/components/Security.tsx, src/components/Footer.tsx, src/components/PhoneSimulator.tsx]

REVISA ESPECÍFICAMENTE:

1. **Cumplimiento estricto de la paleta oficial:**
   - ¿Queda algún rastro de la paleta antigua (Petróleo `#0A1A17`, Menta `#10B981`, Dorado `#F59E0B`) en CSS, componentes o SVG?
   - ¿Se respeta la regla de oro de no usar nunca texto blanco/claro sobre fondo Yellow Sun (`#FFC01A`), utilizando siempre `text-navy-900`?
   - ¿El uso de Yellow Sun se mantiene focalizado en CTAs, `@usuario`, highlights clave y estados activos sin saturar la interfaz?

2. **Accesibilidad y Contraste (WCAG 2.2 AA/AAA):**
   - ¿Todos los textos secundarios cumplen el contraste mínimo usando `text-cloud-400` (`#9CA3AF`) o superior sobre fondos navy?
   - ¿Están presentes los estados `focus-visible`, atributos ARIA (`role="tablist"`, `aria-selected`, `aria-label`, `aria-expanded`) y el soporte para `prefers-reduced-motion`?

3. **Rendimiento Visual y UI en el Simulador:**
   - ¿Las tarjetas de saldo en `PhoneSimulator.tsx` diferencian claramente Bs y USD mediante bandera, etiqueta y borde lateral sutil sin confundirse con los botones CTA?
   - ¿El muro social sigue cumpliendo la regla inquebrantable de NUNCA mostrar montos ni moneda?
   - ¿Se eliminó el exceso de `backdrop-filter` y los orbes con `blur(120px)` en favor de superficies limpias (`.surface`) y `radial-gradient`?

FORMATO DE RESPUESTA:
Para cada hallazgo, indica:
- 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia
- Archivo y línea aproximada
- Descripción del problema y solución accionable en código.
```
