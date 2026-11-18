# Auditoría Integral — Landing Page + Demo Interactiva (Fase 0)

> **Fecha:** 2026-11-16
> **Auditor:** Claude (Opus 5.5) — rol: Principal Software Engineer + Product Designer Senior + Asesor Fintech LatAm
> **Commit auditado:** `7321864` (rama `develop`)
> **Alcance:** `index.html`, `src/**`, `public/**`, configs, `.ai/*`, `GEMINI.md`
> **Estado:** 🟡 Pendiente de aprobación del equipo. **No se modificó código de producción.**

---

## 0. Resumen Ejecutivo

| Área | Nota | Comentario corto |
|---|---|---|
| Calidad de código | 6/10 | Compila limpio (`tsc -b` + `vite build` OK, 79.5 KB gzip JS), pero el simulador tiene un anti-patrón React estructural y un bug de keys duplicadas. |
| UX/UI y conversión | 4/10 | Se ve premium, pero **los CTAs "Únete a la Beta" no hacen nada**: la landing hoy no puede capturar ni un lead. |
| Paleta de marca | 1/10 | **La implementación no usa la paleta oficial.** Todo el sitio está en Petróleo/Menta/Dorado; Midnight Navy / Cool White / Yellow Sun no aparecen en ningún archivo. |
| Demo / lógica de producto | 5/10 | Flujo Enviar → Confirmar → Muro bien encadenado y el muro respeta la regla de "sin montos". Pero **no existe ninguna tasa (BCV ni USDT)** en toda la demo, que es justo el corazón del problema venezolano. |
| Confianza financiera | 3/10 | Cero señales de quién custodia el dinero, sin T&C/privacidad/contacto, y varias afirmaciones que aún no son verdad ("funciona offline", "+200 pre-inscritos"). |

**Las 3 cosas que haría primero:**
1. Conectar el CTA a una lista de espera real (aunque sea Tally/Formspree) y medirla.
2. Migrar a la paleta oficial con tokens semánticos (sección 2.3) y registrar el cambio como ADR #15.
3. Hacer que la demo muestre la tasa BCV/USDT, el saldo que baja tras enviar y el paso del PIN.

---

## 1. Diagnóstico Técnico y Calidad de Código

### 1.1 Estado de verificación

| Check | Resultado |
|---|---|
| `npm run build` (`tsc -b && vite build`) | ✅ 0 errores — JS 259 KB (79.5 KB gzip), CSS 45.8 KB (7.6 KB gzip) |
| `npx oxlint` | ⚠️ **7 warnings** (ver 1.2) — el HANDOFF dice "0 warnings", ya no es cierto |
| Estructura vs `ARCHITECTURE.md §3` | ✅ Coincide, salvo `public/_redirects` (no documentado) |

### 1.2 Hallazgos

| # | Sev. | Archivo:línea | Problema | Solución |
|---|---|---|---|---|
| T1 | 🔴 | `PhoneSimulator.tsx:138-319, 334-357` | `StatusBar`, `BottomTabs`, `WalletScreen`, `SendScreen`, `WallScreen` se **definen dentro del render** del componente padre. React los ve como componentes *nuevos* en cada render, así que se desmontan y remontan cada vez que algo cambia (un like, un cambio de moneda). Efectos: se pierde el scroll del muro al dar like, las animaciones `animate-slide-up` se reinician, y cualquier estado local futuro (input de monto, PIN) se borra en cada tecla. oxlint lo marca 5 veces (`react(static-components)`). | Sacarlos a nivel de módulo (o a archivos propios, ver T9) y pasarles props. |
| T2 | 🔴 | `PhoneSimulator.tsx:108-121` | Cada envío inserta un post con `id: 0` fijo. Si haces la demo **dos veces**, quedan dos posts con `key={0}` → warning de React por keys duplicadas, y `toggleLike(0)` da like a ambos a la vez. Es irónico en una app cuya promesa es la idempotencia. | Generar id con un contador (`useRef`) o `crypto.randomUUID()`; usar un flag `isNew` en lugar de `id === 0` para resaltar. |
| T3 | 🟡 | `PhoneSimulator.tsx:106-124` | El `setTimeout` de 1.8 s no se limpia nunca. Si el usuario cambia de pestaña durante ese tiempo, igual lo mandan al Muro a la fuerza. Si vuelve a Enviar → Confirmar en < 1.8 s, se disparan **dos** timeouts y se crean **dos** posts. | Guardar el id del timer en un `useRef`, limpiarlo al cambiar de tab y al desmontar; bloquear el botón Confirmar mientras `status === 'processing'`. |
| T4 | 🟡 | `PhoneSimulator.tsx:93-96` | `useEffect` que hace `setSendStep('form')` cuando cambia el tab: render en cascada (oxlint `set-state-in-effect`). | Resetear `sendStep` dentro del handler `onTabChange`, no en un efecto. |
| T5 | 🟡 | `PhoneSimulator.tsx:73-84, 241-243, 483, 524` | Inconsistencia de formatos: Bs se formatea con `es-VE` (`1.450,00`) y USD con `en-US` (`120.00`), y la actividad y el monto usan **strings literales** (`"- $5.00"`, `"5.00"`). Viola la regla "montos en céntimos" en espíritu: los números de la demo no salen del modelo. | Un único `formatMoney(amountMinor: bigint \| number, currency: Currency)` en `src/shared/utils/money.ts` con locale `es-VE` para ambas monedas; toda la data de la demo como `amountMinor`. |
| T6 | 🟡 | `PhoneSimulator.tsx:193, 220` | Los saldos (`145_000`, `12_000`) son constantes: enviar $5 no los cambia. Contradice el mensaje "el saldo se deriva del ledger". | Ver sección 3.3: mini-ledger en memoria (`useReducer`) del cual se derivan los saldos. |
| T7 | 🟡 | `index.css:1` | Google Fonts vía `@import` dentro del CSS: cadena bloqueante (HTML → CSS → CSS de Google → woff2) y **7 pesos** de Inter. Mala señal para "optimizado para redes lentas en Venezuela". | `@fontsource-variable/inter` (self-hosted, 1 archivo variable) o, mínimo, `<link rel="preconnect">` + `<link rel="stylesheet">` en `index.html` con 3 pesos (400/600/800). |
| T8 | 🟡 | `App.tsx:11-15`, `index.css:34-53` | 3 orbes de 400–600 px con `blur(100–120px)` en `position: fixed` + `backdrop-filter` en casi todas las tarjetas. En Android de gama baja (la mayoría del mercado VE) esto cuesta FPS al hacer scroll. | Orbes como un único `radial-gradient` en el `body` (sin filter); limitar `backdrop-filter` al navbar y al teléfono; `@media (prefers-reduced-motion)`. |
| T9 | 🟢 | `PhoneSimulator.tsx` (561 líneas) | Un solo archivo con tipos, datos, helpers y 8 componentes. | Preparar la estructura de `ARCHITECTURE.md §3` desde ya: `src/features/demo/{screens,components,data.ts,demo-reducer.ts}`, `src/shared/utils/money.ts`. |
| T10 | 🟢 | `App.tsx:9,12-14`, `PhoneSimulator.tsx:208-213` | Colores fuera del sistema: `bg-[#0A1A17]` hardcodeado, `emerald/teal/amber` de Tailwind por defecto mezclados con tokens propios, y un `style={{...}}` inline para la tarjeta USD. | Todo vía tokens `@theme` y clases utilitarias (ver 2.3). |
| T11 | 🟢 | `Footer.tsx:69` | `new Date()` en render (oxlint `purity`). Inofensivo aquí. | Constante a nivel de módulo `const CURRENT_YEAR = new Date().getFullYear()`. |
| T12 | 🟢 | `tsconfig.app.json` | No tiene `"strict": true` explícito. `GEMINI.md` exige TS estricto. (En TS 7 strict es el default, pero conviene dejarlo explícito para que nadie lo apague por accidente.) No hay alias `@/`. | Añadir `"strict": true`, `"noUncheckedIndexedAccess": true` y `paths: { "@/*": ["src/*"] }` + `resolve.alias` en Vite. |
| T13 | 🟢 | `README.md` | Es el boilerplate de Vite. | README real: qué es Vaivén, `npm run dev`, enlace a `GEMINI.md` y `.ai/`. |
| T14 | 🟡 | `public/_redirects` | Se intenta un redirect a nivel de dominio (`https://vaiven-11y.pages.dev/* → https://vaiven.io/`). Según la documentación de Cloudflare Pages que conozco, `_redirects` **no soporta** redirects a nivel de dominio (solo rutas relativas); eso se hace con *Bulk Redirects*. **Verificar en producción** con `curl -I https://vaiven-11y.pages.dev`. Además no está documentado en ARCHITECTURE. | Si no funciona: Bulk Redirect en el dashboard de Cloudflare + `<link rel="canonical" href="https://vaiven.io/">`. Documentar el hosting (Cloudflare Pages) en ARCHITECTURE. |

### 1.3 Accesibilidad (WCAG 2.2 AA)

| # | Sev. | Dónde | Problema | Solución |
|---|---|---|---|---|
| A1 | 🔴 | Global | Texto de opacidad baja sobre fondo oscuro **no cumple contraste**: `white/20` = 1.9:1, `white/25` = 2.2:1, `white/30` = 2.7:1, `white/40` = 3.8:1 (se necesita 4.5:1 para texto normal). Se usa en descripciones, timestamps, subtítulos y en "🔒 Protegido con tu PIN", que es justo un trust signal. | Texto secundario mínimo `white/60` (≈ 7:1) o, con la nueva paleta, `cloud-400 #9CA3AF` (7:1 sobre navy). Nada por debajo de 4.5:1. |
| A2 | 🟡 | Simulador | Texto de 10 px en muchos lugares. En móvil real se lee muy mal. | Mínimo 11–12 px dentro del mockup; considerar escalar el teléfono a 300–320 px de ancho en desktop. |
| A3 | 🟡 | `Navbar.tsx:51` | Botón hamburguesa sin `aria-label` ni `aria-expanded`; el menú no cierra con `Esc`. | `aria-label="Abrir menú"`, `aria-expanded={menuOpen}`, `aria-controls`. |
| A4 | 🟡 | Global | No hay estilos de foco visibles (`focus-visible`). Navegar con teclado es "a ciegas". | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun-500` en botones/links. |
| A5 | 🟡 | Simulador | Tabs sin `role="tablist"`/`aria-selected`; el botón de comentario no tiene texto ni label; el SVG del escudo no tiene `aria-hidden`; los avatares emoji se leen literalmente ("cara con lentes de sol"). | Roles ARIA en tabs, `aria-label` en icon-buttons, `aria-hidden` en decorativos. Envolver el teléfono en `role="region" aria-label="Demo interactiva de Vaivén"`. |
| A6 | 🟡 | `index.css`, `PhoneSimulator.tsx:323` | `animate-float`, `pulse` y `ping` infinitos sin respetar `prefers-reduced-motion`. Además el float mueve un área interactiva (dificulta clic). | `@media (prefers-reduced-motion: reduce) { .animate-float, .animate-pulse-menta { animation: none } }`; no aplicar float al contenedor clicable, sino solo a la sombra/glow. |
| A7 | 🟢 | Navbar / anclas | El navbar fijo tapa el título de la sección al saltar a `#features`/`#security`. | `scroll-margin-top: 5rem` en las secciones, o `html { scroll-padding-top: 5rem }`. |
| A8 | 🟢 | `Navbar.tsx:25` | `<a href="#">` en el logo recarga al tope con hash vacío. | `href="/"` o `#top` + `aria-label="Vaivén, inicio"`. |

### 1.4 Responsive

- ✅ El layout colapsa bien (hero en columna, grids 1→2→3).
- 🟡 En móvil el teléfono (580 px de alto) queda **debajo** de todo el copy y de los CTAs: el usuario tiene que hacer scroll para ver la demo, que es el activo más fuerte de la página. Sugerencia: en `< lg` mostrar primero headline + subtítulo, luego el teléfono, y luego CTAs + social proof.
- 🟡 En móvil, "Probar demo" apunta a `#simulator`, que está 1 pantalla más abajo y se mueve (float). Funciona, pero se siente raro.
- 🟢 Roadmap del footer en móvil: los separadores se ocultan y los chips quedan sueltos; aceptable.

### 1.5 SEO / Metadatos

- Faltan Open Graph y Twitter Card (`og:title`, `og:description`, `og:image` 1200×630). **Crítico para Venezuela**: la landing se va a compartir por WhatsApp e Instagram, y sin `og:image` el preview sale vacío.
- Falta `<link rel="canonical">`, `apple-touch-icon`, `manifest.webmanifest`.
- `theme-color` = `#0A1A17` (paleta vieja) → `#111827`.

---

## 2. Auditoría de UX/UI y Conversión

### 2.1 Test de los 5 segundos

| Pregunta | ¿Se entiende? | Comentario |
|---|---|---|
| ¿Qué es Vaivén? | ✅ Sí | "Pago Móvil, pero con dólares y con tus amigos" es un headline excelente: se apoya en un referente que todo venezolano ya conoce. **No lo cambien.** |
| ¿Cómo funciona? | 🟡 Parcial | "Billetera dual Bs + USD" está bien, pero no queda claro **cómo meto y saco dinero** (Pago Móvil / USDT / transferencia). Es la primera duda de cualquier venezolano. |
| ¿Por qué es seguro? | 🔴 No | Arriba del fold no hay ninguna señal de seguridad. La sección de seguridad existe, pero habla en lenguaje de ingenieros ("libro mayor de doble entrada", "idempotencia", "feature flag", "Regla #1 del PRD") y no responde lo que pregunta el usuario: *¿quién tiene mi dinero? ¿qué pasa si Vaivén cierra? ¿me pueden robar?* |
| ¿Qué hago ahora? | 🔴 Nada | Los 3 botones "Únete a la Beta" (`Navbar.tsx:45,73`, `Hero.tsx:39`) **no tienen `onClick` ni `href`**. La tasa de conversión hoy es 0% por construcción. |

### 2.2 Hallazgos de UX/UI

| # | Sev. | Dónde | Problema | Recomendación |
|---|---|---|---|---|
| U1 | 🔴 | CTAs | No hay captura de leads. | Modal o sección `#beta` con **teléfono (WhatsApp) + @usuario deseado**. Reservar el @usuario es un gancho viral muy fuerte ("asegura tu @ antes que otro"). Mostrar posición en la lista y botón "Comparte por WhatsApp para subir puestos". |
| U2 | 🔴 | Hero social proof | "+200 pre-inscritos" es un número fijo sin respaldo y con avatares emoji. Si no es verificable, **es un riesgo reputacional** con usuarios e inversionistas. | Mostrarlo solo cuando sea un conteo real de la lista de espera. Mientras tanto, usar algo verdadero: "Beta cerrada · cupos limitados". |
| U3 | 🔴 | `Features.tsx:51` | "Funciona offline" contradice `ARCHITECTURE.md` ("el Service Worker nunca cachea datos financieros") y hoy no existe ni manifest ni SW. "PWA instalable" tampoco es verdad todavía. | Reescribir como promesa futura o honesta: "Pensada para datos móviles: liviana y rápida incluso con 3G". |
| U4 | 🟡 | Copy técnico | "Libro Mayor de Doble Entrada", "Idempotencia Obligatoria", "Regla #1 del PRD", "feature flag", "Fase 0 — Pre-lanzamiento", roadmap por fases internas. Esto le habla al equipo, no al usuario. | Traducir a beneficios: "Cada bolívar está contado dos veces" · "Si tocas dos veces, solo se cobra una" · "Nadie ve cuánto envías". Mover el detalle técnico a una sección "Para aliados e inversionistas" o a una página `/seguridad`. |
| U5 | 🔴 | Trust signals | No hay: quién opera Vaivén, quién custodia los fondos, cómo se respaldan los "dólares", términos, privacidad, contacto, redes sociales, ni un correo. Para una fintech esto es lo que más frena el registro. | Footer con: razón social (cuando exista), T&C, Política de Privacidad, contacto (WhatsApp/IG/email), y una sección FAQ ("¿De dónde salen los dólares?", "¿Cómo retiro?", "¿Qué pasa si pierdo el teléfono?"). |
| U6 | 🟡 | Hero | No se dice **cómo entra y sale el dinero**. | Debajo del subtítulo, una franja de 3 íconos: "Recarga por Pago Móvil o USDT → Envía gratis a cualquier @ → Retira a tu banco". |
| U7 | 🟡 | Marca | Tres logos distintos: ícono `Zap` (rayo) en navbar/footer, una "V" en el teléfono y la "V" del favicon. El rayo es genérico (lo usan decenas de fintechs). | Unificar en un solo isotipo "V" (sugerencia: una V con un trazo de ida y vuelta, que refleja "vaivén") en Yellow Sun sobre Navy. Componente `<Logo size />` reutilizable. |
| U8 | 🟡 | Jerarquía | Features y Security usan la misma estructura (grid de 6 tarjetas glass) y se funden visualmente. La página no tiene "picos" de ritmo. | Insertar entre Hero y Features una sección **"Cómo funciona" en 3 pasos** y, antes del footer, un **CTA final** a pantalla completa en Yellow Sun. |
| U9 | 🟢 | Hero | Badge "Fase 0 — Pre-lanzamiento Venezuela": "Fase 0" no significa nada para el usuario. | "🇻🇪 Lanzamiento en Venezuela · Beta 2027". |
| U10 | 🟢 | Features | "Más barato que el Pago Móvil bancario": en VE el Pago Móvil interbancario tiene comisión muy baja; la comparación puede ser cuestionada. | Comparar contra lo que realmente duele: "Sin comisión entre usuarios Vaivén. Sin brechas ocultas al convertir". |

### 2.3 Paleta de colores — Validación y propuesta

#### Diagnóstico

**La paleta oficial no está implementada.** `grep` de `#111827`, `#F3F4F6` y `#FFC01A` en el repo: **0 resultados**. Todo usa:

| Hoy (implementado) | Oficial (marca) |
|---|---|
| Fondo `petroleo-900 #0A1A17` (verde petróleo) | **Midnight Navy `#111827`** |
| CTA `menta-500 #10B981` (verde) | **Yellow Sun `#FFC01A`** |
| Texto `white` + opacidades | **Cool White `#F3F4F6`** |
| Acento USD `dorado #F59E0B` | (no aplica — ver nota) |

Además `ARCHITECTURE.md §4` documenta la paleta vieja como oficial → **conflicto documental** que hay que resolver con un ADR antes de tocar código (los agentes siguen ARCHITECTURE por regla de `GEMINI.md`).

#### Contraste de la paleta oficial (calculado)

| Combinación | Ratio | Uso |
|---|---|---|
| Cool White `#F3F4F6` sobre Navy `#111827` | **16.1:1** ✅ AAA | Texto principal |
| Yellow Sun `#FFC01A` sobre Navy | **10.8:1** ✅ AAA | Highlights, links, cifras clave |
| Navy sobre Yellow Sun (texto del botón) | **10.8:1** ✅ AAA | CTA primario |
| Cool White sobre Yellow Sun | **1.5:1** ❌ | **Prohibido**: nunca texto blanco en botón amarillo |
| `#9CA3AF` sobre Navy | 7.0:1 ✅ | Texto secundario |
| `#6B7280` sobre Navy | 3.7:1 ⚠️ | Solo texto grande (≥ 18 px) o íconos |

La paleta oficial es **excelente** en contraste y tiene más personalidad que la actual: el amarillo sobre navy es muy reconocible y se diferencia del verde que usan casi todas las billeteras y bancos digitales.

#### Reglas de uso propuestas

1. **Yellow Sun es escaso, y por eso funciona.** Úsenlo solo para: CTA primario (1 por vista), el `@usuario`, la palabra clave del headline y estados activos. Si todo es amarillo, nada resalta. Regla práctica: ≤ 10% de la superficie de cada pantalla.
2. **Las monedas no se diferencian por color de marca.** Hoy Bs = verde y USD = dorado. Con la nueva paleta, si USD es amarillo, se confunde con los CTAs. Diferencien las monedas por **ícono + etiqueta + bandera** (🇻🇪 Bs / 💵 USD), con tarjetas en el mismo tono navy y un acento lateral sutil.
3. **Colores semánticos aparte de la marca** (no son parte de la paleta, pero los necesita cualquier fintech): éxito `#34D399` (9.2:1), error `#F87171` (6.4:1). Solo para estados ("Recibiste", "Fondos insuficientes"), nunca decorativos.
4. **El glass de cada tarjeta** pasa de blanco translúcido sobre verde a `navy-800` sólido con borde `white/8`: más legible y más barato de renderizar que `backdrop-filter`.

#### Tokens sugeridos (`src/index.css`)

```css
@theme {
  /* ── Marca: Midnight Navy (base) ── */
  --color-navy-950: #0B1120;   /* fondo del teléfono, footer */
  --color-navy-900: #111827;   /* ★ Midnight Navy — fondo principal */
  --color-navy-800: #1F2937;   /* superficies / tarjetas */
  --color-navy-700: #374151;   /* bordes, divisores */
  --color-navy-600: #4B5563;   /* hover de superficies */

  /* ── Marca: Cool White (soporte) ── */
  --color-cloud-50:  #F9FAFB;
  --color-cloud-100: #F3F4F6;  /* ★ Cool White — texto principal / tarjetas claras */
  --color-cloud-300: #D1D5DB;  /* texto en tarjetas */
  --color-cloud-400: #9CA3AF;  /* texto secundario (mín. permitido sobre navy) */

  /* ── Marca: Yellow Sun (acento) ── */
  --color-sun-300: #FFD866;    /* hover suave / texto sobre navy */
  --color-sun-400: #FFCB3D;    /* hover del CTA */
  --color-sun-500: #FFC01A;    /* ★ Yellow Sun — CTA, highlights */
  --color-sun-600: #E6A800;    /* pressed */

  /* ── Semánticos (no marca) ── */
  --color-success: #34D399;
  --color-danger:  #F87171;

  --font-sans: 'Inter Variable', system-ui, -apple-system, sans-serif;
}

body { @apply bg-navy-900 text-cloud-100 antialiased font-sans; }

/* Superficies */
.surface        { @apply bg-navy-800/70 border border-white/[0.08] rounded-2xl; }
.surface-raised { @apply bg-navy-800 border border-white/[0.12] rounded-2xl shadow-lg shadow-black/30; }
.surface-sun    { @apply bg-sun-500/[0.08] border border-sun-500/25 rounded-2xl; }

/* Botones */
.btn-primary {
  @apply inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5
         bg-sun-500 text-navy-900 font-bold text-sm
         hover:bg-sun-400 active:bg-sun-600 active:scale-[0.97] transition
         shadow-lg shadow-sun-500/20
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun-300;
}
.btn-secondary {
  @apply inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5
         border border-cloud-100/20 text-cloud-100 font-medium text-sm
         hover:bg-white/[0.06] transition
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun-300;
}

/* Texto */
.text-muted     { @apply text-cloud-400; }
.text-highlight { @apply text-sun-500; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
}
```

#### Mapa de migración (buscar → reemplazar)

| Hoy | Nuevo |
|---|---|
| `bg-petroleo-900`, `bg-[#0A1A17]` | `bg-navy-900` |
| `bg-petroleo-950` | `bg-navy-950` |
| `glass` | `surface` |
| `glass-strong` (navbar) | `bg-navy-900/80 backdrop-blur-md border-b border-white/[0.08]` |
| `glass-menta` | `surface-sun` (solo para la tarjeta destacada) |
| `bg-menta-500 … text-petroleo-900` / `from-menta-500 to-menta-600` (CTAs) | `btn-primary` |
| `text-menta-400` (highlights, `@usuario`) | `text-sun-500` |
| `text-white` | `text-cloud-100` |
| `text-white/40`, `/45`, `/50` | `text-cloud-400` |
| `text-white/20`, `/25`, `/30` | `text-cloud-400` (o eliminar si es decorativo) |
| Gradiente dorado en "dólares" (headline) | `text-sun-500` sólido |
| Gradiente menta en "amigos" (headline) | `text-cloud-100` subrayado con `decoration-sun-500` |
| Tarjeta USD con `style={{…}}` inline | `surface` + etiqueta 💵 USD |
| `text-red-400/80` (débito) | `text-danger` |
| Orbes `emerald/teal/amber` | 1 `radial-gradient` de `sun-500/6%` arriba a la derecha |
| `favicon.svg` (V verde sobre `#0A1A17`) | V `#FFC01A` sobre `#111827` |
| `<meta name="theme-color" content="#0A1A17">` | `#111827` |

---

## 3. Análisis de la Demo Interactiva y Lógica de Producto

### 3.1 Lo que funciona bien

- ✅ El flujo **Inicio → Enviar → Confirmar → ¡Enviado! → Muro** cuenta una historia completa en 4 clics.
- ✅ La regla #4 de `GEMINI.md` se cumple: el muro **nunca** muestra monto ni moneda, en ningún camino del código. El texto "Los montos nunca se muestran en el muro" es un gran diferenciador.
- ✅ El post nuevo aparece arriba con un resaltado: refuerza la parte social.
- ✅ El toggle Bs/USD en el envío comunica bien la idea de "billetera dual".

### 3.2 Lo que falta o confunde

| # | Sev. | Problema | Por qué importa |
|---|---|---|---|
| D1 | 🔴 | **No hay ninguna tasa en toda la demo.** Ni BCV, ni USDT, ni spread. El botón "Convertir" no hace nada. Features promete "tasa BCV y spread transparente". | En Venezuela, *la tasa ES el producto*. Lo primero que hace un venezolano al abrir una billetera es ver "¿a cuánto está?". Sin esto la demo se siente de otro país. |
| D2 | 🔴 | El saldo **no baja** después de enviar $5, y la actividad reciente no registra el envío. | Rompe la sensación de realismo justo en el momento clave ("¿qué pasó con mi dinero?"). |
| D3 | 🟡 | No hay paso de **PIN**: solo un texto "Protegido con tu PIN". | El PIN es su principal señal de seguridad. Mostrar un teclado de 6 puntos cuesta poco y transmite mucha confianza. |
| D4 | 🟡 | Monto, destinatario y nota son fijos (no editables). | Un inversionista va a querer escribir un monto. Con un teclado numérico simple (sin input nativo) se gana mucho realismo. |
| D5 | 🟡 | Muchos botones muertos: Enviar / Recibir / Convertir en las tarjetas, el chevron del destinatario, el comentario del muro. | Cada clic que no responde le resta credibilidad. O funcionan, o se quitan, o muestran un toast "Disponible en la beta". |
| D6 | 🟡 | No hay forma de **recibir / cobrar** (el "Request" de Venmo). | Cobrar ("me debes la mitad de la pizza") es el uso social número uno y el motor viral: el que cobra invita al que no tiene la app. |
| D7 | 🟡 | El muro no muestra **controles de visibilidad** por pago (Público / Amigos / Privado). | Es su segundo diferenciador de seguridad y no se ve. |
| D8 | 🟢 | En el muro, el pago propio aparece como "Tú" sin @; el resto con @. El emoji 💸 en el post propio sugiere dinero, aunque no sea un monto. | Consistencia. Usar el emoji que eligió el usuario en la nota. |
| D9 | 🟢 | "Buenos días" fijo, "9:41" fijo, usuario "María V." en la wallet pero el avatar del header es 😎. | Pequeñas inconsistencias que un ojo atento nota. |

### 3.3 Tasas BCV / USDT — Propuesta de presentación

Contexto del mercado: el usuario venezolano convive con **dos referencias**: la tasa oficial **BCV** y la tasa del mercado **USDT** (P2P). La diferencia entre ambas, la brecha cambiaria, es lo que más le preocupa al usuario al convertir.

**Recomendación de producto (decisión de los fundadores, no técnica):** definan **qué tasa usa Vaivén para convertir** y díganlo explícitamente. Mostrar ambas como referencia y aplicar una sola de forma transparente genera confianza; esconder cuál se aplica la destruye. ⚠️ Antes de mostrar una tasa distinta a la BCV como tasa de conversión, validen con asesoría legal local el marco cambiario y de criptoactivos vigente (BCV / SUNACRIP / SUDEBAN). Esto no es asesoría legal, solo una alerta de riesgo.

**En la demo:**

1. **Ticker de tasas** arriba de las tarjetas de saldo (Inicio):
   ```
   ┌──────────────────────────────────────────┐
   │ BCV  Bs 52,40   ·   USDT  Bs 61,10       │
   │ Actualizado hace 3 min  ⓘ                │
   └──────────────────────────────────────────┘
   ```
   (Valores ilustrativos, marcados como "demo"; nunca presentarlos como datos reales.)
2. **Equivalencia bajo cada saldo:** `$ 120,00` → `≈ Bs 6.288,00 (BCV)`. Responde "¿cuánto es eso en bolívares?" sin que el usuario saque la calculadora.
3. **Pantalla Convertir** (hoy no existe), que modele exactamente el `RateQuote` de ARCHITECTURE:
   - Input "Pagas Bs ___" → "Recibes $ ___".
   - Desglose: tasa aplicada, spread en %, **comisión: Bs 0,00**.
   - **Tasa congelada con cuenta regresiva** ("Tasa válida por 0:30"). Al expirar: "La tasa cambió. Nueva tasa: …" + botón "Actualizar". Esto demuestra en la UI el concepto `expiresAt` del backend.
4. **Recibo de la transacción** (tap en una fila de actividad): fecha, ID corto, tasa usada, estado. Es el "comprobante" que en VE se comparte por WhatsApp; es clave para la confianza.

### 3.4 Casos borde que la demo debería mostrar (o el producto real debe manejar)

| Caso | Feedback visual sugerido |
|---|---|
| Fondos insuficientes | Monto en rojo + "Te faltan $2,30. ¿Convertir desde Bs?" (atajo a Convertir). |
| Monto 0 / vacío | Botón Continuar deshabilitado. |
| Enviarse a sí mismo | "No puedes enviarte dinero a ti mismo". |
| @usuario no existe | "No encontramos a @carlitos". Sin sugerencias de usuarios parecidos (regla anti-enumeración). |
| Primer pago a un desconocido | Aviso anti-estafa: "Es la primera vez que le pagas a @x. Verifica que sea la persona correcta." (protección contra ingeniería social, muy relevante en VE). |
| Doble toque en Confirmar | Botón pasa a "Procesando…" y se bloquea. Es la idempotencia hecha visible. |
| Red lenta / timeout | Estado intermedio "Procesando…" > 3 s → "Tu pago está en proceso. No lo repitas; te avisaremos." Nunca un error ambiguo que invite a reintentar. |
| PIN incorrecto | Vibración + "PIN incorrecto. Te quedan 2 intentos." |
| Tasa expirada | Ver 3.3, punto 3. |
| Recarga pendiente | Tarjeta "Recarga de Bs 500,00 en revisión · ~15 min" (refleja el flujo `FundingRequest` con aprobación del operador). |
| Retiro sobre el umbral | "Tu retiro requiere una revisión adicional de seguridad (hasta 24 h)": la regla de cuatro ojos explicada en lenguaje humano. |

### 3.5 Arquitectura sugerida para la demo

Un `useReducer` con un **mini-ledger en memoria** que haga que la demo refleje sus reglas de negocio reales:

```ts
// src/features/demo/demo-reducer.ts (propuesta)
type Currency = 'BS' | 'USD'
interface DemoEntry { id: string; currency: Currency; amountMinor: number; kind: 'P2P_OUT' | 'P2P_IN' | 'CONVERSION' | 'DEPOSIT' }
interface DemoState { entries: DemoEntry[]; wall: WallPost[]; pendingTxId: string | null }

// El saldo se DERIVA, nunca se guarda:
const balanceOf = (s: DemoState, c: Currency) =>
  s.entries.filter(e => e.currency === c).reduce((acc, e) => acc + e.amountMinor, 0)

// SEND_CONFIRMED valida saldo >= monto (regla "sin negativos") e ignora un txId repetido (idempotencia).
```

Así, los mismos principios que venden en la sección de seguridad se *ven* funcionando en la demo, y el código se reutiliza como base de las pruebas de la Fase 1.

---

## 4. Asesoría Estratégica y Próximos Pasos

### 4.1 Lo que más impacta a cada audiencia

**Usuarios reales (venezolanos 18–35):**
- **Reservar tu @usuario** en la lista de espera: escasez + identidad + viralidad.
- **Cobrar a amigos** (split de la cuenta): es lo que hace crecer a una P2P social. El que cobra trae al que no tiene la app.
- **Comprobante compartible** por WhatsApp (imagen del recibo, sin exponer el saldo).
- Honestidad radical en tasas y comisiones: en un mercado con mucha desconfianza, decir "esta es la tasa, este es nuestro spread" es una ventaja competitiva.

**Inversionistas / aliados:**
- La demo debe mostrar **cómo gana dinero Vaivén**: el spread visible en Convertir y la opción de Retiro Exprés (1–1,5%) en el flujo de retiro.
- Una sección o ruta `/aliados` con: tamaño del mercado, modelo de ingresos (tabla de `ARCHITECTURE.md §6.E`), el roadmap y la arquitectura de seguridad (ahí sí, el lenguaje técnico es un activo).
- **Métricas reales de la lista de espera** (inscritos, % que comparten, ciudades) valen más que cualquier slide.
- Una postura clara de **cumplimiento regulatorio y custodia**: es la primera pregunta de cualquier fondo serio en LatAm.

### 4.2 Plan priorizado

#### 🚨 Alertas Críticas (corregir ya, antes de seguir escalando)

| # | Acción | Archivos | Esfuerzo |
|---|---|---|---|
| C1 | **Decidir la paleta y registrar ADR #15** en `ARCHITECTURE.md §4` (reemplazar Petróleo/Menta/Dorado por Navy/Cool White/Yellow Sun). Sin esto, cada agente seguirá generando UI verde. | `.ai/ARCHITECTURE.md` | 30 min |
| C2 | **CTAs funcionales**: capturar leads (teléfono + @usuario deseado). Sin backend: Tally / Formspree / Google Form embebido. Añadir aviso de privacidad mínimo junto al formulario. | `Navbar.tsx`, `Hero.tsx`, nuevo `BetaSignup.tsx` | 2–3 h |
| C3 | **Quitar afirmaciones falsas o no verificables**: "+200 pre-inscritos", "Funciona offline", "PWA instalable" (como hecho presente). | `Hero.tsx`, `Features.tsx` | 15 min |
| C4 | **Bug de keys duplicadas + timer sin cleanup** (T2, T3) y **componentes definidos en render** (T1). | `PhoneSimulator.tsx` | 1–2 h |
| C5 | **Contraste**: eliminar todo texto < 4.5:1 (A1). | Global | 1 h (se resuelve junto con la migración de paleta) |
| C6 | **Validar con asesoría legal** cómo se comunica "dólares" (¿USD custodiado? ¿USDT?) y qué tasa se muestra, antes de lanzar una campaña pública. | Copy | Externo |

#### ⚡ Quick Wins (hoy)

| # | Acción | Archivos |
|---|---|---|
| Q1 | Migrar a la paleta oficial con los tokens de 2.3 y el mapa de migración. | `index.css`, todos los componentes, `favicon.svg`, `index.html` |
| Q2 | Open Graph + Twitter Card + `og:image` 1200×630 en navy/amarillo con el headline. | `index.html`, `public/og.png` |
| Q3 | Fuente self-hosted (`@fontsource-variable/inter`) y quitar el `@import` de Google. | `index.css`, `package.json` |
| Q4 | Ticker de tasas (BCV/USDT, marcado "demo") + equivalencia en Bs bajo el saldo USD. | `PhoneSimulator.tsx` |
| Q5 | Que el saldo baje y la actividad registre el envío tras confirmar. | `PhoneSimulator.tsx` |
| Q6 | Accesibilidad básica: `aria-label` en la hamburguesa e icon-buttons, `focus-visible`, `prefers-reduced-motion`, `scroll-padding-top`. | `Navbar.tsx`, `index.css`, `PhoneSimulator.tsx` |
| Q7 | Reescribir el copy de seguridad en lenguaje humano (U4) y quitar "Fase 0"/"PRD" de la UI pública. | `Security.tsx`, `Hero.tsx`, `Footer.tsx` |
| Q8 | Logo unificado (`<Logo />`) y quitar el ícono `Zap`. | `Navbar.tsx`, `Footer.tsx`, `PhoneSimulator.tsx` |
| Q9 | Botones muertos de la demo: conectarlos o mostrar un toast "Disponible en la beta". | `PhoneSimulator.tsx` |

#### 🛠️ Mejoras de Medio Plazo (antes del backend real)

| # | Acción |
|---|---|
| M1 | Refactor de la demo a `src/features/demo/` con `useReducer` + mini-ledger (3.5). Que el reducer tenga tests (suma cero, sin negativos, idempotencia): son los mismos invariantes que la Fase 1. |
| M2 | Pantallas nuevas en la demo: **PIN**, **Convertir** (con tasa congelada y countdown), **Cobrar**, **Recibo**, selector de **visibilidad** del post. |
| M3 | Casos borde de 3.4 en la demo (fondos insuficientes, aviso de primer pago, procesando/timeout). |
| M4 | Nuevas secciones en la landing: "Cómo funciona" (3 pasos), "Recarga y retira" (Pago Móvil / USDT), FAQ, CTA final, footer legal. |
| M5 | `src/shared/utils/money.ts` con `formatMoney(amountMinor, currency)` en `es-VE`, y tipo `Currency` compartido que luego importará el frontend real. |
| M6 | Alias `@/`, `strict: true` explícito, README real, script `npm run check` = `tsc -b && oxlint && vite build`, y CI (GitHub Actions) que lo corra en cada PR. |
| M7 | Analítica respetuosa con la privacidad (Plausible / Cloudflare Web Analytics) para medir la conversión del CTA y el uso de la demo (eventos: `demo_send_confirmed`, `beta_signup`). |
| M8 | Manifest + íconos PWA (sin Service Worker de datos todavía) para que "instalable" sea verdad. |
| M9 | Documentar hosting (Cloudflare Pages), dominio `vaiven.io` y la estrategia de redirect en `ARCHITECTURE.md`; verificar T14. |

---

## 5. Checklist de ejecución para el próximo agente (Cursor)

> Ejecutar **solo** los ítems que el equipo marque como aprobados. Respetar la Regla de Cierre de `GEMINI.md`.

- [ ] **C1** — ADR #15 + reescribir `ARCHITECTURE.md §4` con los tokens de la sección 2.3.
- [ ] **Q1** — Migrar tokens en `index.css` y aplicar el mapa de migración en todos los componentes.
- [ ] **C3 / Q7** — Corregir copy (afirmaciones falsas, jerga técnica, "Fase 0").
- [ ] **C4** — Refactor de `PhoneSimulator.tsx`: componentes fuera del render, ids únicos, timer con cleanup, reset de `sendStep` en el handler. Verificar `npx oxlint` → 0 warnings.
- [ ] **Q4 / Q5** — Tasas + saldo derivado en la demo.
- [ ] **Q6 / C5** — Accesibilidad y contraste.
- [ ] **C2** — Formulario de beta (requiere decidir proveedor).
- [ ] **Q2 / Q3 / Q8** — OG tags, fuente self-hosted, logo unificado.
- [ ] Verificación: `npm run build` + `npx oxlint` + prueba manual en móvil 360 px y desktop 1440 px.
- [ ] Cierre: actualizar `HANDOFF.md`, `CLAUDE_REQUEST.md` y `ARCHITECTURE.md`.

### Decisiones que necesitan a los fundadores (bloqueantes)

1. ¿Aprobada la paleta oficial y el ADR #15? ¿Se mantiene alguna diferenciación de color entre Bs y USD?
2. ¿Qué tasa aplica Vaivén al convertir (BCV, USDT o una propia) y cómo se comunica? (con validación legal)
3. ¿"Dólares" en Vaivén es USD custodiado, USDT o ambos? Afecta el copy de toda la landing.
4. ¿Proveedor del formulario de lista de espera y qué datos se piden (teléfono, @usuario, ciudad)?
5. ¿Se crea una sección o página `/aliados` para inversionistas?
