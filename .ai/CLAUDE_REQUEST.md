# Prompt de Auditoría — Vaivén

> **Instrucciones:** Copiar el prompt de la sección activa y pegarlo en una sesión de auditoría externa (Claude, Gemini, ChatGPT) junto con los archivos relevantes.

---

## Auditoría Activa: Integración de logotipo y favicons oficiales

```
Actúa como Auditor Senior de Frontend Fintech (React 19 + TypeScript estricto + Tailwind CSS v4 + Vite 8). Revisa la integración del logotipo oficial y los favicons en la landing page y el simulador de "Vaivén".

CONTEXTO Y ARQUITECTURA:
- La landing y el simulador usan paleta Obsidian (#09090B) + Cool White (#F3F4F6) + Electric Blue (#3B82F6 / #2563EB). Ver `.ai/ARCHITECTURE.md` (§3 Estructura y §4 Identidad Visual).
- Los favicons oficiales están en `public/` (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-512x512.png`) y el logotipo oficial en `src/assets/images/logo-vaiven.png` (PNG 400x100 RGBA).

CAMBIOS IMPLEMENTADOS:
1. `index.html`: reemplazado `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` por:
   - `<link rel="icon" href="/favicon.ico" sizes="any" />`
   - `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />`
   - `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`
   - `<meta name="theme-color" content="#09090B" />` (único en `<head>`).
2. `src/components/Navbar.tsx`: importa `logoVaiven` desde `../assets/images/logo-vaiven.png`; mantiene `<a>` con `flex items-center shrink-0` y foco visible; reemplaza el ícono cuadrado azul con "V" + texto por `<img src={logoVaiven} alt="Vaivén" className="h-8 md:h-9 w-auto object-contain" />`.
3. `src/components/Footer.tsx`: importa `logoVaiven` y reemplaza el bloque del logo inferior izquierdo por `<img src={logoVaiven} alt="Vaivén" className="h-6 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity" />`.
4. `src/components/PhoneSimulator.tsx`: importa `logoVaiven` y reemplaza `<h3 className="text-[26px] font-bold tracking-tight">Vaivén</h3>` en el header superior de `HomeScreen` por `<img src={logoVaiven} alt="Vaivén" className="h-6 w-auto object-contain" />`, alineado con `items-center` junto al pill `Bs. · VES`.

ARCHIVOS A REVISAR:
[Pegar aquí: index.html, src/components/Navbar.tsx, src/components/Footer.tsx, src/components/PhoneSimulator.tsx (imports + header de HomeScreen), .ai/ARCHITECTURE.md §3–§4]

REVISA ESPECÍFICAMENTE:
1. **Seguridad y Configuración `<head>`:** ¿Hay meta tags duplicados, rutas rotas, riesgo en el manejo de assets o discrepancias con Vite / Cloudflare Pages? ¿Falta enlazar `icon-512x512.png` en un futuro Web App Manifest para la PWA?
2. **Accesibilidad y Jerarquía Semántica:** ¿El cambio de `<h3>Vaivén</h3>` a `<img>` dentro de `PhoneSimulator.tsx` afecta el árbol de encabezados (`h1` → `h3`/`h4`) o lectores de pantalla? ¿El enlace del `Navbar` conserva `aria-label`, foco visible y área táctil adecuada sin deformar el layout (`shrink-0`)?
3. **Casos Borde de Layout y Contraste:** En `400x100` (ratio 4:1), ¿`h-8 md:h-9 w-auto` (Navbar) y `h-6 w-auto` (Footer y PhoneSimulator) evitan desbordamiento en viewports de 320px–375px? ¿La alineación vertical con el pill `Bs. · VES` es correcta?
4. **Cumplimiento de `ARCHITECTURE.md` y Alcance:** Confirma que no se alteró ningún otro componente, regla de negocio del simulador ni token de paleta.

FORMATO DE RESPUESTA:
Para cada hallazgo: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia — Archivo:Línea — Problema — Solución concreta en código.
```

---

## Auditoría anterior: Paleta Obsidian + Electric Blue y retiro del pitch de 3 actos (ADR #21)

```
Actúa como Auditor Senior de Frontend Fintech (React 19 + TypeScript estricto + Tailwind v4). Revisa la migración de paleta de la landing de "Vaivén".

CONTEXTO: la paleta pasó de Yellow Sun a Electric Blue: acento #3B82F6, hover #2563EB, texto destacado #60A5FA, tintes rgb(59 130 246 / 0.12) y bordes rgb(59 130 246 / 0.25), sobre Obsidian #09090B con tarjetas #111114 y bordes #27272A. Tokens en src/index.css (@theme). Se quitó el pitch de 3 actos de Features y se añadió una línea de acento superior idéntica a la de Seguridad.

ARCHIVOS: src/index.css, src/App.tsx, src/components/{Navbar,Hero,Features,Security,Footer,PhoneSimulator}.tsx, public/favicon.svg

REVISA:
1. Residuos: ¿queda algún color amarillo/dorado (clases, hex, rgba) en código o SVG?
2. Contraste WCAG AA: los CTAs usan texto blanco sobre #2563EB (5,17:1, hover #1D4ED8); confirma que ningún texto blanco quede sobre #3B82F6 (3,68:1) salvo el glifo del logo; texto electric-400 sobre tarjetas #111114/#18181B; foco visible.
3. Consistencia: ¿todos los acentos usan los tokens electric-* o hay hex sueltos? ¿Las dos líneas divisorias comparten la misma utilidad?
4. Espaciado vertical tras quitar el pitch (Hero → Características → Seguridad).
5. Que no cambiaran textos ni lógica del Hero, PhoneSimulator, Seguridad ni Hoja de Ruta.

FORMATO: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia — Archivo:Línea — Problema — Solución concreta.
```

## Auditoría anterior: Landing (Hero + Pitch Narrativo en 3 Actos) + Regla de velocidad para el PIN en `PhoneSimulator.tsx` (ADR #20)

```
Actúa como Auditor Senior de Frontend Fintech (React 19 + TypeScript estricto + Tailwind CSS v4) y Product UX Reviewer. Revisa la actualización de la Landing Page y la nueva regla de velocidad del PIN en `PhoneSimulator.tsx` para "Vaivén".

CAMBIOS IMPLEMENTADOS (ADR #20):
1. **Hero Section (`src/components/Hero.tsx`):**
   - H1: "Envía dinero a tus amigos al instante y sin comisiones." ("al instante" resaltado en Yellow Sun `text-sun-500`).
   - Subtítulo: "Olvídate de pedir datos bancarios ni enviar captures. Eliges a tu amigo, escribes el monto y el dinero llega en menos de un segundo."
   - Único botón CTA: "Únete a la Beta →" (eliminado el botón secundario "Probar demo").
   - 3 beneficios cortos debajo del botón: "Envío en menos de 1 segundo", "0% de comisión entre amigos", "Muro social sin mostrar montos".
   - Cero menciones a "Pago Móvil", "bolívares", "@usuario" ni al PIN.
2. **Pitch Narrativo en 3 Actos (`src/components/Features.tsx`) y limpieza de la Landing (`Security.tsx`, `Footer.tsx`, `index.html`):**
   - Acto 1 (El problema), Acto 2 (La fricción) y Acto 3 (La solución con gancho) integrados en la sección de propuesta de valor.
   - Eliminada cualquier mención residual a "Pago Móvil", "bolívares", "@usuario" o "billetera dual" en los textos de la landing.
3. **Regla de velocidad para el PIN de 6 dígitos (`src/components/PhoneSimulator.tsx`):**
   - Función `isSavedFriend(username)` comprueba si el destinatario pertenece a la lista de amigos agendados (`CONTACTS`).
   - Si el destinatario está agendado (`@carlos`, `@mariana`, `@aldemar`, `@cesar`, `@erika`), el envío se ejecuta directo sin pedir el PIN de 6 dígitos.
   - Si el destinatario NO está agendado (ej. `@luisa`, `@jose`, `@valentina` buscados en el directorio), se solicita el PIN de 6 dígitos antes de procesar.

ARCHIVOS A REVISAR:
[Pegar aquí: src/components/Hero.tsx, src/components/Features.tsx, src/components/Security.tsx, src/components/Footer.tsx, index.html, src/components/PhoneSimulator.tsx]

REVISA ESPECÍFICAMENTE:
1. **Cumplimiento del Copy y Restricciones:**
   - ¿Coinciden palabra por palabra el H1, subtítulo, beneficios del Hero y los 3 actos del pitch narrativo?
   - ¿Queda alguna mención residual a "Pago Móvil", "bolívares", "@usuario" o "billetera dual" en los textos de la landing?
2. **Lógica y Seguridad del PIN (`PhoneSimulator.tsx`):**
   - ¿Existe algún caso borde donde un destinatario no agendado pueda saltarse el PIN de 6 dígitos, o donde una solicitud (`mode === 'request'`) pida PIN por error?
   - ¿Se mantienen intactas la idempotencia (`idempotencyKey`), la prohibición de saldos negativos y el blindaje de montos en el muro social?
3. **Contraste, Accesibilidad y Responsive Design:**
   - ¿Todas las tarjetas del Pitch Narrativo en 3 Actos y del Hero cumplen contraste WCAG AA/AAA con la paleta Obsidian / Cool White / Yellow Sun?

FORMATO DE RESPUESTA:
Para cada hallazgo: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia · archivo y línea aproximada · explicación · solución accionable en código.
```

---

## Auditoría anterior: Simulador — referencia USD a tasa BCV + Calculadora BCV bimodal (ADR #19)

```
Actúa como Auditor Senior de Frontend Fintech (React 19 + TypeScript estricto + Tailwind CSS v4). Revisa el último cambio en el simulador interactivo de "Vaivén" (PWA de pagos P2P sociales para Venezuela).

REGLAS DEL PRD QUE DEBEN CUMPLIRSE:
- RN-01: el MVP tiene una única billetera en Bs. NO hay saldo en USD ni envíos en USD.
- RN-02: el equivalente en USD de un monto en Bs se muestra SOLO como referencia, a tasa BCV.
- RN-04: NO hay conversión de saldos entre monedas. La tasa BCV solo sirve para mostrar equivalencias y para los umbrales en USD (RN-17: cuatro ojos por encima de $50).
- Split Bill está fuera del MVP (PRD §2.2, Fase 2); se mantiene en la demo con etiqueta "Fase 2".
- Montos siempre en enteros (céntimos). Nada de floats para dinero. El muro social nunca muestra montos ni moneda.

QUÉ CAMBIÓ (solo src/components/PhoneSimulator.tsx):
1. Constante `BCV_RATE = 236_45` (Bs. céntimos por 1 USD) como fuente única de la tasa demo. `FOUR_EYES_THRESHOLD_MINOR` ahora se deriva de ella (50 USD → Bs. 11.822,50).
2. Helpers enteros `bsToUsdMinor`, `usdToBsMinor`, `formatUsdRef`, `formatReference`.
3. Tarjeta de Billetera: debajo del saldo en Bs muestra "≈ $X USD · Ref. BCV", derivado del mini-ledger en cada render (respeta "ocultar saldos").
4. Vista Billetera bimodal con selector superior: "Calculadora BCV" (por defecto; componente `BcvCalculator`) ↔ "Dividir Cuenta" (`SplitBillPanel`, etiqueta "Fase 2").
   - La calculadora acepta Bs o USD, muestra el equivalente y un botón "Enviar Bs. X" que abre el flujo de Enviar con el monto EN Bs (`openSend(null, 'send', bsMinor)`).
5. Barra inferior: la 2.ª pestaña usa el icono `Calculator` (abre la Calculadora); el atajo "Dividir" del Home abre directamente Dividir Cuenta.

ARCHIVOS A REVISAR:
[Pegar aquí: src/components/PhoneSimulator.tsx, .ai/PRD.md §2 y §4.1, .ai/ARCHITECTURE.md §4 y ADR #17 / #19]

REVISA ESPECÍFICAMENTE:
1. Cumplimiento RN-01 / RN-04: ¿existe alguna ruta en la que el USD acabe como saldo, como moneda de un envío, en un `LedgerEntry` o en un comprobante? ¿La calculadora puede alterar el ledger?
2. Aritmética: precisión y redondeo de `bsToUsdMinor` / `usdToBsMinor` (¿floor es lo correcto?), riesgo de overflow con el máximo de 9 dígitos enteros, y que el monto en Bs entregado a "Enviar" desde una entrada en USD sea exactamente el mostrado en el botón.
3. Coherencia: ¿el umbral derivado de cuatro ojos sigue siendo Bs. 11.822,50 y se aplica igual que antes a recargas y retiros?
4. Casos borde: monto 0, "0.", valores muy pequeños (Bs. 0,01 → $0,00), alternar Bs/USD con monto escrito, "ocultar saldos" activo, volver a la Billetera desde la barra vs. desde el atajo "Dividir".
5. Accesibilidad y UX: roles `tablist`/`tab`/`tabpanel` y `radiogroup`/`radio`, estado `disabled` del botón, legibilidad del texto "Ref. BCV" sobre `obsidian-800` (WCAG AA).
6. Copy: que quede claro que el USD es solo referencia y que los envíos son siempre en Bs.

FORMATO DE RESPUESTA:
Para cada hallazgo: 🔴 Crítico / 🟡 Medio / 🟢 Sugerencia · función y línea aproximada · explicación · solución con el bloque de código exacto de reemplazo.
```

---

## Auditoría anterior: Demo y landing solo en Bs + paleta Obsidian + `schema.prisma` (ADR #15–#18)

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
