# Handoff — Estado del Proyecto Vaivén

> **Última actualización:** 2026-12-03
> **Actualizado por:** Antigravity — Eliminación de la franja "Acceso anticipado · Beta cerrada" en Features.tsx

---

## ✅ Listo para Revisión

### 0000000000000000. Eliminación de la franja "Acceso anticipado · Beta cerrada"

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`src/components/Features.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ (`187ms`) |

**Cambios**
- Eliminado el bloque completo `"Acceso anticipado · Beta cerrada"` y su titular `"Abrimos cupos por lotes para los primeros grupos de amigos en Venezuela."` (junto con su `border-t`).
- Ajustado el padding inferior de `Features` (`pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-32 lg:pb-24`) para una transición limpia hacia el único divisor superior de `Security`.

### 000000000000000. Retiro del botón intermedio en "Acceso anticipado · Beta cerrada"

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`Features.tsx`, `App.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ (`210ms`) |

**Archivos modificados**

```
src/components/Features.tsx — Retirado el botón "Reserva tu @usuario →", imports ArrowRight/Button, FeaturesProps y onJoinBeta;
                              franja "Acceso anticipado · Beta cerrada" ajustada a bloque limpio de ancho completo (max-w-2xl en el titular)
src/App.tsx                 — Retirada la prop onJoinBeta de <Features /> (se mantienen Hero y Footer intactos)
```

### 00000000000000. Pulido UI/UX Mobile (conversión, ritmo vertical, contraste, menú y estados)

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`ChapterVignettes.tsx`, `Navbar.tsx`, `Hero.tsx`, `Features.tsx`, `Security.tsx`, `Footer.tsx`) y Simulador (`PhoneSimulator.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ (`221ms`) · Desbloqueo síncrono de `document.body.style.overflow` al cerrar menú móvil o navegar a anclas ✅ |

**Archivos modificados**

```
src/components/ChapterVignettes.tsx — Retirado enlace "Descúbrelo en la demo interactiva ↗" (y ArrowUpRight) de PrivacyVignette
src/components/PhoneSimulator.tsx   — Chip secundario (border-electric-600/25 bg-electric-500/10) para "Simular aprobación del operador";
                                      compactDetail() + leading-snug sin truncamiento abrupto en "Mitad del Ridery";
                                      cierre del mockup móvil (-mb-[88px], ring-1 ring-white/[0.08]), degradado inferior protector + pb-32 en tabpanel;
                                      ActivitySkeleton al cambiar pestañas, estados empty en MovementList/WallList,
                                      alerta role="alert" + aria-invalid en TopUpSheet (referencia duplicada), h-11 w-11 en botón ocultar saldo
src/components/Navbar.tsx           — Backdrop oscuro uniforme (bg-obsidian-950/90 backdrop-blur-md) al abrir menú móvil,
                                      bloqueo de scroll del body con liberación síncrona en closeMenu() + cleanup en unmount/Escape/resize,
                                      áreas táctiles >= 44px (h-11 w-11, min-h-12)
src/components/Hero.tsx             — Ritmo inferior pb-20 sm:pb-24 y contraste mejorado en bajada (text-cloud-300)
src/components/Features.tsx         — Ritmo vertical py-20 sm:py-24 lg:py-32, scroll-mt-20 y contraste en subtítulo (text-cloud-300)
src/components/Security.tsx         — Ritmo vertical py-20 sm:py-24 lg:py-32, scroll-mt-20 y contraste en párrafo intro (text-cloud-300)
src/components/Footer.tsx           — Contraste reforzado en "Guarda tu lugar.", título "Hoja de ruta" y textos legales (text-cloud-300)
```

### 0000000000000. Correcciones Mobile en vaiven.io (5 ajustes)

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Simulador (`PhoneSimulator.tsx`) y Landing (`Footer.tsx`, `ChapterVignettes.tsx`, `Features.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ (`319ms`) · `grep` confirma 0 ocurrencias restantes de `"Únete a la Beta"` |

**Archivos modificados**

```
src/components/PhoneSimulator.tsx   — (1) pb-28 aplicado al tabpanel de Mis Movimientos/Muro Social + min-h-0 flex-1 pt-5 en el sheet blanco
                                      y cabecera compactada (pb-4) para que la barra flotante no tape movimientos ni la nota de privacidad;
                                      tabular-nums en likes y shrink-0 en ShieldCheck
                                      (2) Carrusel "Envío rápido" ajustado a gap-2 px-4 scroll-pl-4 y whitespace-nowrap para que @andrea no se corte
src/components/Footer.tsx           — (3) Hito "Próximo" corregido de "al instante" a "Lista de espera"
                                      (5) CTA de cierre unificado a "Reserva tu @usuario →"
src/components/ChapterVignettes.tsx — (4) Filas de "Privacidad por diseño" con flex items-start + dd inline-flex items-start justify-end gap-1.5
                                      y Check con mt-0.5 shrink-0 para mantener el check pegado a "Solo amigos en común" en saltos de línea móviles
src/components/Features.tsx         — (5) CTA intermedio de Acceso anticipado unificado a "Reserva tu @usuario →"
```

### 000000000000. Datos de prueba cotidianos de Venezuela en PhoneSimulator

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Simulador (`PhoneSimulator.tsx`), Landing (`ChapterVignettes.tsx`, `Navbar.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Cambios**
- `src/components/PhoneSimulator.tsx`:
  - Perfil principal: `"Fulanito de Tal"` (`@fulanito`, iniciales `FT` con `initialsOf` ignorando `"de"`, teléfono `+58 412 •••• 420`).
  - Contactos de Envío rápido: `@jose` (JR), `@maria` (MG), `@luis` (LM), `@andrea` (AV); `QR_PAYER = 'andrea'`; directorio no agendado para probar PIN: `@carlos`, `@valentina`.
  - Movimientos iniciales (`tabular-nums` añadido en `MovementRow`, libro mayor reconciliado en enteros a `Bs. 42.500,00`): Gasolina pa' la playa  (`-Bs. 1.250,00 · @jose`), La vaca de los perros (`-Bs. 2.400,00 · @luis`), Mitad del Ridery (`+Bs. 1.800,00 · @maria`), Caimanera (`-Bs. 4.500,00 · @andrea`).
  - Muro Social (sin montos ni moneda): `"☕ Cafecito de la tarde"`, `"⛽️ Gasolina pa' la playa "`, `"🌭 La vaca de los perros"`, `"⚽️ Caimanera"`.
- `src/components/ChapterVignettes.tsx`: alineado ejemplo de `SpeedVignette` a `@jose`.
- `src/components/Navbar.tsx`: `Demo` movido al primer lugar (`Demo · Características · Seguridad`).

### 00000000000. Actualización de textos del Hero

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`src/components/Hero.tsx`) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores · `npm run build` ✅ |

**Cambios**
- H1: `"Envía dinero a tus amigos al instante."` (`"al instante"` en `#3B82F6` / `text-electric-500`)
- Bajada: `"Olvídate de pedir datos bancarios, perder tiempo y convierte cada pago en una historia en tu muro."`
- CTA principal: `"Reserva tu @usuario →"` (conectado a `BetaModal`)

### 0000000000. Auditoría responsiva (móvil, tablet, escritorio) + 8 reglas de diseño y BetaModal

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing completa (`App.tsx`, `BetaModal.tsx`, `Navbar.tsx`, `Hero.tsx`, `Features.tsx`, `ChapterVignettes.tsx`, `Security.tsx`, `Footer.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Archivos creados / modificados**

```
src/components/BetaModal.tsx        — Nuevo sheet móvil / modal tablet-desktop para "Únete a la Beta" con estados
                                      empty/disabled, loading (Skeleton), error recuperable (Retry) y success (tabular-nums)
src/App.tsx                         — overflow-x-hidden → overflow-x-clip (restaura lg:sticky en Security), <main>, estado betaOpen
src/components/Navbar.tsx           — aria-controls="mobile-nav-menu" y cierre con tecla Escape
src/components/Hero.tsx             — Tipografía fluida calibrada para 360px/tablet/desktop y onJoinBeta
src/components/Features.tsx         — Layout dedicado de tablet (md:grid-cols-12: 6/6), sm:grid-cols-2 en "Y además", onJoinBeta
src/components/ChapterVignettes.tsx — Padding progresivo p-5 sm:p-6 lg:p-8
src/components/Security.tsx         — Índice de 3 columnas a partir de md: (no sm:) para mayor legibilidad, onJoinBeta
src/components/Footer.tsx           — Línea de tiempo horizontal desde md:grid-cols-4 (vertical en móvil/sm), onJoinBeta
```

### 000000000. Estado activo en Azul Eléctrico (#3B82F6) con scroll spy en Navbar

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`Navbar.tsx`, `use-scroll-spy.ts`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Archivos creados / modificados**

```
src/hooks/use-scroll-spy.ts — Hook con IntersectionObserver + soporte de clic para #features, #security y #simulator;
                              mantiene sin enlace activo el tope del Hero y actualiza al hacer scroll o clic
src/components/Navbar.tsx   — Estado activo en Azul Eléctrico (#3B82F6 / text-electric-500, font-medium) con línea inferior
                              en escritorio, punto indicador en móvil y aria-current="location"
```

### 00000000. Limpieza de CTAs en Navbar y Hero

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`Navbar.tsx`, `Hero.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Archivos modificados**

```
src/components/Navbar.tsx — Eliminado el botón "Únete a la Beta" en escritorio y móvil; quedan solo Características, Seguridad y Demo
                            con px-5 sm:px-8 alineado al resto de la landing y áreas táctiles mínimas de 40px
src/components/Hero.tsx   — Eliminado "Probar la demo ↓" junto al CTA principal; foco único en "Únete a la Beta →"
```

### 0000000. Retiro del muro social en la landing y refuerzo de Beta cerrada (ADR #22 rev. 2)

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`App.tsx`, `Navbar.tsx`, `Features.tsx`, `ChapterVignettes.tsx`, `Security.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Archivos eliminados**

```
src/components/SocialWallShowcase.tsx — Eliminado: el muro social queda reservado exclusivamente para la demo interactiva
```

**Archivos modificados**

```
src/App.tsx                        — Flujo limpio: Hero → Features → Security → Footer
src/components/Navbar.tsx          — Retirados los enlaces #muro-social (quedan Características, Seguridad, Demo + CTA)
src/components/ChapterVignettes.tsx — WallVignette reemplazada por PrivacyVignette (reglas de privacidad + enlace a #simulator)
src/components/Features.tsx        — Énfasis explícito en Beta cerrada + banda editorial de cierre con CTA primario "Únete a la Beta"
src/components/Security.tsx        — Énfasis explícito en Beta cerrada + botón secundario "Únete a la Beta" (variant="ghost") en la columna izquierda
```

| Decisiones técnicas | |
|---|---|
| Expectativa del muro social | Ninguna vista previa ni lista de publicaciones del muro aparece en la landing; la experiencia vive solo en `PhoneSimulator` |
| Distribución de CTAs de Beta | Jerarquía clara y espaciada: CTA primario en Hero, CTA primario al cierre de Características, CTA secundario (`ghost`) en la columna sticky de Seguridad y CTA de cierre en Footer |

### 000000. Retiro de "Pruébalo aquí" y sección editorial del Muro Social (ADR #22 rev.)

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`SocialWallShowcase.tsx`, `App.tsx`, `Hero.tsx`, `Navbar.tsx`, `money.ts`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ |

**Archivos eliminados**

```
src/components/AmountPlayground.tsx  — Eliminado: duplicaba la prueba de montos que ya vive en PhoneSimulator
src/components/PlaygroundPreview.tsx — Eliminado junto a AmountPlayground
src/hooks/use-bcv-rate.ts            — Eliminado (sin otros consumidores)
```

**Archivos creados / modificados**

```
src/components/SocialWallShowcase.tsx — Nueva banda editorial #muro-social (5/7 cols): propuesta del muro social sin montos,
                                        3 indicadores en tabular-nums, acceso directo a #simulator, feed interactivo con
                                        filtros (Todos / Amigos en común), likes (aria-pressed) y Skeleton de carga
src/App.tsx                           — Sustituye <AmountPlayground /> por <SocialWallShowcase />
src/components/Hero.tsx               — Enlace secundario #prueba → #simulator ("Probar la demo")
src/components/Navbar.tsx             — Enlace #prueba → #muro-social ("Muro" / "Muro social")
src/lib/money.ts                      — Retirados parseBsInput y toBsInputValue (solo usados por AmountPlayground)
```

| Decisiones técnicas | |
|---|---|
| Sin duplicación de prueba interactiva | Toda interacción de montos y simulación de pagos vive exclusivamente en `PhoneSimulator` (`#simulator`) |
| Privacidad estructural en el muro | `WallItem` en `SocialWallShowcase.tsx` no contiene campos de monto ni moneda |

### 00000. Rediseño estructural editorial de la landing (ADR #22)

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing completa (Hero, nueva sección "Prueba un monto", Features, Security, Footer, Navbar) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-12-03 |
| **Referencia de diseño** | Stitch, proyecto `16467335215456207023` (*Vaivén Native Wallet Redesign*), design system "Vaivén Editorial" (`assets/3577e8a5146a436bb79bb9eb56ac3bab`) |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `npm run build` ✅ · **Pendiente:** revisión visual en navegador (360 px, 768 px, 1280 px) |

**Archivos creados**

```
src/lib/money.ts                      — Helpers de dinero compartidos (enteros): BCV_RATE, formatMoney, formatUsdRef, bsToUsdMinor,
                                        usdToBsMinor, parseBsInput (sin floats), toBsInputValue
src/hooks/use-bcv-rate.ts             — Tasa BCV de la demo con latencia simulada (650 ms) → estado loading/ready para el skeleton
src/components/ui/Button.tsx          — Botón base (primary/ghost, md/sm) con hover/focus-visible/active/disabled
src/components/ui/Skeleton.tsx        — Placeholder de carga con dimensiones reales
src/components/AmountPlayground.tsx   — Sección #prueba: input grande en Bs, montos sugeridos (aria-pressed), pestañas
                                        "Tu comprobante / Lo que ve el muro" (flechas de teclado), CTA deshabilitado con monto 0
src/components/PlaygroundPreview.tsx  — Desglose (comisión Bs. 0,00, recibe, referencia BCV con skeleton, tiempo) + vista de muro
src/components/ChapterVignettes.tsx   — Escenas de producto de los capítulos 01/02/03
```

**Archivos modificados**

```
src/App.tsx                       — Inserta <AmountPlayground /> entre Hero y Features
src/components/Hero.tsx           — Grilla de 12 columnas; propuestas de valor dentro de una frase (enlaces a #instantaneo, #sin-comision,
                                    #muro); se eliminan las viñetas sueltas; CTA principal + enlace "Prueba un monto"
src/components/Features.tsx       — Grilla 3×2 de tarjetas → 3 capítulos numerados con escenas de producto + fila de texto "Y además"
src/components/Security.tsx       — Grilla 2×3 de tarjetas → índice editorial numerado + cita destacada ("Blindaje Social");
                                    copy de cuatro ojos alineado con la regla (>50 USD BCV: 2 operadores o 1 admin)
src/components/Footer.tsx         — Cierre con CTA + hoja de ruta como línea de tiempo (<ol>, aria-current="step")
src/components/Navbar.tsx         — Enlace "Prueba" (#prueba) y CTAs con ui/Button
src/components/PhoneSimulator.tsx — Importa los helpers de dinero desde src/lib/money.ts (se eliminan las copias locales);
                                    en la sesión anterior: pb-32 en la hoja blanca y tabular-nums en el saldo
src/index.css                     — (sesión anterior) .surface con border-white/[0.08] y sombra fina
```

| Decisiones técnicas | |
|---|---|
| Muro sin montos por estructura | `WallPreview` y `WallVignette` no reciben ninguna prop de monto: no pueden renderizarlo aunque cambie el código del padre (RN del muro) |
| Dinero solo en enteros | `parseBsInput` usa regex + `parseInt` sobre dígitos (máx. 9 enteros, 2 decimales); la entrada inválida se ignora y se conserva el último valor válido |
| Skeleton honesto | La tasa BCV es constante en la demo; `useBcvRate` simula 650 ms para ejercitar el estado de carga. En producción debe leer `BcvRate` y añadir estado de error con reintento |
| Sin alias `@/` | El proyecto no tiene alias configurado; se usan imports relativos |

| Puntos críticos / Riesgos | |
|---|---|
| `.ai/PRD.md` no existe | GEMINI.md exige leerlo; no está en el repo. Se usaron ARCHITECTURE.md y GEMINI.md como fuente de reglas |
| Verificación visual pendiente | Revisar en navegador el titular a `xl:text-[4.75rem]` junto al teléfono de 360 px y la línea de tiempo en móvil |
| CTA "Únete a la Beta" | Sigue sin acción (no hay formulario/waitlist definido) |
| Clases CSS sin uso | `.btn-primary`, `.btn-secondary`, `.surface-electric` y `.divider-electric` ya no se usan en la landing; se dejaron por si las usa otra vista |

### 0000. Integración de logotipo y favicons oficiales

| Campo | Detalle |
|---|---|
| **Módulo / feature** | Landing (`index.html`, `Navbar.tsx`, `Footer.tsx`) y Simulador (`PhoneSimulator.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-20 |
| **Verificación** | `npx tsc -p tsconfig.app.json --noEmit` ✅ · `npm run build` (`tsc -b && vite build`) ✅ · `npm run lint` (`oxlint`): 0 errores, 2 warnings `react(refs)` preexistentes en `PhoneSimulator.tsx` |

**Archivos modificados**

```
index.html                        — Reemplazado /favicon.svg por /favicon.ico, /favicon-32x32.png y /apple-touch-icon.png;
                                    mantiene <meta name="theme-color" content="#09090B" /> sin duplicados
src/components/Navbar.tsx         — Importa logoVaiven (../assets/images/logo-vaiven.png); reemplaza el ícono "V" + texto por <img>
                                    con className="h-8 md:h-9 w-auto object-contain" y enlace con "flex items-center shrink-0"
src/components/Footer.tsx         — Importa logoVaiven; reemplaza el bloque de logo inferior izquierdo por <img> con
                                    className="h-6 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity"
src/components/PhoneSimulator.tsx — Importa logoVaiven; reemplaza el <h3>Vaivén</h3> del header de HomeScreen por <img> con
                                    className="h-6 w-auto object-contain" alineado con items-center junto a "Bs. · VES"
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Prompt de auditoría actualizado para logotipo y favicons
.ai/ARCHITECTURE.md               — Estructura de proyecto actualizada con los nuevos assets en public/ y src/assets/images/
```

| Decisiones técnicas | |
|---|---|
| Import estático con Vite | `logo-vaiven.png` se importa como módulo ES desde `../assets/images/logo-vaiven.png` (tipado por `vite/client` en `tsconfig.app.json`), permitiendo hashing automático en `dist/assets/` |
| Sin duplicación de `theme-color` | Se reordenó `<meta name="theme-color" content="#09090B" />` junto a los favicons reemplazando la etiqueta previa para no duplicar el meta tag |
| Alcance estricto | No se modificó ningún otro componente, texto ni regla de estilo fuera de los 4 archivos solicitados y la documentación `.ai/` |

| Puntos críticos / Riesgos | |
|---|---|
| `public/icon-512x512.png` y `public/favicon.svg` | `public/icon-512x512.png` quedó copiado a `dist/` pero aún no existe `manifest.webmanifest` enlazado; `public/favicon.svg` figuraba eliminado (`D`) en `git status` previo |
| Verificación visual pendiente | Verificado por typecheck, build y lint; pendiente inspección visual en navegador (desktop y móvil) para confirmar proporción y contraste del PNG sobre Obsidian |

### 000. Paleta Obsidian + Electric Blue, sin pitch de 3 actos (ADR #21)

| Campo | Detalle |
|---|---|
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `tsc -b` ✅ · `npm run build` ✅ · `oxlint` sin errores (1 warning `react(refs)` preexistente) · navegador: 0 elementos con color amarillo, divisores idénticos (1 px, 2/3 de ancho, `py-24` en ambas secciones), consola limpia |

```
src/index.css                 — Tokens electric-400/500/600, electric-tint, electric-line, obsidian-850;
                                 utilidades .surface-electric, .badge-electric, .divider-electric; .btn-primary azul + texto blanco
src/components/Features.tsx   — Eliminado el pitch de 3 actos (storyActs) y sus íconos; encabezado → grilla de 6 tarjetas;
                                 nueva línea de acento superior (.divider-electric)
src/components/{Navbar,Hero,Security,Footer}.tsx, App.tsx — Logo, CTAs, highlights, badge, viñetas, íconos, tarjeta
                                 "Blindaje Social", paso activo de la hoja de ruta, punto del footer y glow de fondo en azul
src/components/PhoneSimulator.tsx — CTAs de Billetera en azul con texto blanco; outlines de foco en electric-400
public/favicon.svg            — "V" en #3B82F6
```

| Puntos críticos | |
|---|---|
| Contraste del CTA | ✅ Resuelto: los 5 botones con texto blanco usan `#2563EB` (5,17:1) y hover `#1D4ED8` (aprobado por los fundadores). El logo "V" sigue en `#3B82F6` (glifo grande de marca) |
| Regla de PIN (ADR #20) | Saltar el PIN para contactos agendados contradice PRD §5.2 paso 4 (PIN en todo envío). Revisar con los fundadores |

### 00. Landing (Hero + Pitch Narrativo en 3 Actos) + Regla de velocidad para el PIN (ADR #20)

| Campo | Detalle |
|---|---|
| **Módulo** | Landing (`Hero.tsx`, `Features.tsx`, `Security.tsx`, `Footer.tsx`, `index.html`) y Simulador (`PhoneSimulator.tsx`) |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `npm run build` (`tsc -b` + `vite build`) ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` preexistentes · `grep` confirma 0 menciones a `"Pago Móvil"`, `"bolívares"` o `"@usuario"` en los componentes de la landing |

**Archivos modificados**

```
src/components/Hero.tsx           — Nuevo H1 ("Envía dinero a tus amigos al instante y sin comisiones." con "al instante" en Yellow Sun),
                                    nuevo subtítulo, eliminado botón secundario ("Probar demo") dejando solo "Únete a la Beta →",
                                    y lista de 3 beneficios cortos debajo del CTA
src/components/Features.tsx       — Integrado el nuevo Pitch Narrativo en 3 actos (Acto 1: El problema, Acto 2: La fricción, Acto 3: La solución con gancho)
                                    y actualizadas las tarjetas de características sin menciones a "Pago Móvil", "bolívares" ni "@usuario"
src/components/Security.tsx       — Ajustada la tarjeta de PIN ("PIN Inteligente y Hasheado") para reflejar envío rápido a amigos agendados y PIN para nuevos destinatarios/retiros
src/components/Footer.tsx         — Ajustado roadmap sin mención a moneda específica
index.html                        — Meta description alineada con el nuevo copy del Hero
src/components/PhoneSimulator.tsx — Regla de velocidad para el PIN: `isSavedFriend(draft.recipient)` permite enviar directo sin PIN a amigos agendados (`CONTACTS`),
                                    solicitando el PIN de 6 dígitos únicamente para destinatarios no agendados (`@luisa`, `@jose`, `@valentina`) y retiros
.ai/ARCHITECTURE.md               — Documentada la regla de velocidad del PIN y registrado ADR #20
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Prompt de auditoría actualizado para ADR #20
```

| Decisiones técnicas | |
|---|---|
| Copy limpio en la landing | Se eliminó cualquier mención a `"Pago Móvil"`, `"bolívares"`, `"@usuario"`, `"billetera dual"` o `"PIN"` en el Hero y en el pitch narrativo de 3 actos |
| Regla de velocidad del PIN | En `PhoneSimulator.tsx`, `const requiresPin = draft.mode === 'send' && !isSavedFriend(draft.recipient)`. Los 5 contactos de `CONTACTS` envían directo (600 ms → comprobante); los usuarios del directorio general (`@luisa`, `@jose`, `@valentina`) piden el PIN de 6 dígitos |
| Indicador en el buscador | En `RecipientPicker`, cada resultado muestra `Amigo agendado` o `No agendado · pide PIN` para que quien pruebe la demo entienda por qué se salta o se solicita el PIN |

| Puntos críticos / Riesgos | |
|---|---|
| Actualización pendiente del PRD | Tal como se indicó en la solicitud, el `.ai/PRD.md` (§5.1 y §5.2 paso 4) se actualizará en un paso posterior para formalizar la regla de velocidad del PIN en amigos agendados |

---

### 0. Simulador: saldo referencial en USD (tasa BCV) + Calculadora BCV bimodal (ADR #19)

| Campo | Detalle |
|---|---|
| **Módulo** | Simulador (`src/components/PhoneSimulator.tsx`) — solo este componente |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-18 |
| **Verificación** | `npm run build` (`tsc -b` + `vite build`) ✅ · `npm run lint`: 0 errores, 2 warnings `react(refs)` idénticas a las de `HEAD` (sin advertencias nuevas) |

**Archivos modificados**

```
src/components/PhoneSimulator.tsx — BCV_RATE (fuente única de la tasa demo), helpers bsToUsdMinor/usdToBsMinor/formatUsdRef,
                                    línea "≈ $X USD · Ref. BCV" bajo el saldo de la tarjeta Billetera, vista bimodal
                                    (BcvCalculator ↔ SplitBillPanel con etiqueta "Fase 2"), icono Calculator en la barra inferior
.ai/ARCHITECTURE.md               — §4 (estética del simulador) y ADR #19
.ai/HANDOFF.md                    — Este archivo
.ai/CLAUDE_REQUEST.md             — Nueva auditoría activa (ADR #19)
```

| Decisiones técnicas | |
|---|---|
| Tasa BCV | `BCV_RATE = 236_45` (Bs. céntimos por 1 USD). El umbral de cuatro ojos ahora se **deriva** de ella (`FOUR_EYES_THRESHOLD_USD_MINOR = 50_00` → Bs. 11.822,50), así cambiar la tasa mantiene coherente RN-17 |
| Aritmética | Solo enteros: `bsToUsdMinor = floor(bs × 100 / BCV_RATE)`, `usdToBsMinor = floor(usd × BCV_RATE / 100)`. Redondeo hacia abajo para no sobrestimar la referencia |
| Referencia en la tarjeta | Derivada en cada render de `deriveBalances(ledger)`, así que se actualiza sola tras P2P, recargas aprobadas, retiros, etc. Respeta "ocultar saldos" |
| Calculadora BCV | Pestaña por defecto. Entrada en Bs o USD (toggle + botón central `ArrowUpDown`), resultado "Equivale a", aviso "Solo referencia · no convierte tu saldo". Botón `Enviar Bs. X` lleva el monto **en Bs** al flujo de Enviar (si se tecleó en USD, envía su equivalente en Bs). No crea asientos ni toca saldos |
| Dividir Cuenta | Misma interfaz y lógica, extraída a `SplitBillPanel`, con etiqueta "Fase 2" (PRD §2.2) |
| Navegación | Barra inferior → Billetera abre la Calculadora; el atajo "Dividir" del Home abre directamente Dividir Cuenta (`walletTab`) |

| Puntos críticos / Riesgos | |
|---|---|
| ADR #17 vs. ADR #19 | El ADR #17 decía "no mencionar dólares" por petición de los fundadores. Este cambio lo revierte **solo en el simulador** por alineación con el PRD (RN-02). Los textos de la landing siguen sin USD: pendiente para la siguiente tarea |
| Tasa ilustrativa | `BCV_RATE` es fija en la demo; en producción vendrá de la última `BcvRate` (RN-03) |
| No revisado en navegador | Solo verificado por build + lint en esta sesión |

---

### 1. Landing + demo solo en Bolívares, paleta oficial y schema Prisma

| Campo | Detalle |
|---|---|
| **Módulo** | Landing, simulador (`PhoneSimulator.tsx`), backend (schema), documentación |
| **Rama** | `develop` (sin commit) |
| **Fecha** | 2026-11-17 |
| **Verificación** | `tsc -b` ✅ · `npm run build` ✅ · `prisma validate` ✅ · `oxlint`: 2 warnings `react(refs)` que ya existían en el commit `5e36ccd` · revisado en navegador (desktop + móvil 375 px): Dividir Cuenta, retiro con 4 ojos, sin errores de consola |

**Archivos creados**

```
backend/prisma/schema.prisma   — Schema del MVP: User, Account (balanceMinor + AccountKind con cuentas SYSTEM_*),
                                 Transaction, LedgerEntry, BcvRate, FundingRequest, FundingApproval, Friendship,
                                 AuditLog + enums (incl. RejectionReason, FriendshipStatus)
backend/prisma/constraints.sql — CHECK (saldo de usuario ≥ 0, montos > 0, cuentas distintas) + triggers append-only
backend/.env.example           — DATABASE_URL de ejemplo
.claude/launch.json            — Configuración del dev server para previsualizar
```

**Archivos modificados**

```
src/components/PhoneSimulator.tsx — Solo Bs: fuera tarjetas duales, CurrencyToggle, Calculadora BCV y USDT.
                                    Billetera = 1 tarjeta Bs + Dividir Cuenta (se mantiene, CTA Yellow Sun).
                                    Regla 4 ojos para recargas y retiros > Bs. 11.822,50 ("2 operadores", sin "Supervisor").
                                    Retiro Exprés eliminado: retiros gratis, "Menos de 10 min" (SLA del PRD).
                                    Paleta: obsidian-*/cloud-100; zinc-500 → zinc-400 (oscuro) / zinc-600 (claro) por contraste.
src/components/{Hero,Features,Security,Footer}.tsx — Copy sin dólares/USD/billetera dual ni jerga interna;
                                    se quitaron "+200 pre-inscritos", "Funciona offline" y "Fase 0".
src/index.css, App.tsx, Navbar.tsx — Tokens navy-* → obsidian-* (#09090B).
index.html, public/favicon.svg     — theme-color y favicon en Obsidian; meta description sin dólares.
.ai/ARCHITECTURE.md                — Fusión: alineación con el PRD (ADR #6–#14, recuperada del stash) + paleta Obsidian
                                    (ADR #15) + simulador (ADR #16) + demo solo Bs (ADR #17) + schema creado (ADR #18).
GEMINI.md, .cursor/rules/workflow.mdc — Recuperados del stash: leer el PRD primero; reglas de saldo materializado,
                                    4 ojos a $50 y MVP solo en Bs.
.ai/AUDIT_LANDING_DEMO.md          — Referencias de paleta → ADR #15.
```

| Decisiones técnicas | |
|---|---|
| Nuevo lema | "Pago Móvil, pero **al instante** y con tus amigos." |
| Umbral 4 ojos en la demo | Bs. 11.822,50 = $50 × tasa demo 236,45. La UI solo muestra Bs; el USD queda en un comentario del código |
| Contraste | `zinc-500` falla AA en Obsidian (4,1:1) y en Cool White (4,4:1); se sustituyó según la superficie |
| Neutrales | La escala `zinc` es la familia de Obsidian (`zinc-950` = `#09090B`) |

| Puntos críticos / Riesgos | |
|---|---|
| Split Bill y Cobro QR | En la demo por decisión de los fundadores; en el PRD son Fase 2 |
| Equivalencia USD (PRD RN-02) | El PRD permite mostrar el equivalente USD a tasa BCV, pero se quitó de la demo por pedido de los fundadores. Si se vuelve a mostrar, actualizar el PRD o la landing para que coincidan |
| CTAs "Únete a la Beta" | Siguen sin acción (auditoría C2) |
| `react(refs)` en `useSafeTimeouts` y otro componente | 2 warnings de oxlint preexistentes |

### 2. PRD definitivo del MVP

| Campo | Detalle |
|---|---|
| **Archivos** | `.ai/PRD.md` (PRD), `.ai/PRD_QA_BASE.md` (Q&A de los cofundadores revisado, REV-1…REV-18) |
| **Estado** | 5 decisiones abiertas en `PRD.md §9` (D-01…D-05) |

### 3. Simulador Monochrome + Vista Bimodal (Antigravity, 2026-11-17)

Mini-ledger, PIN, comprobantes, muro, recargas/retiros y Split Bill (ADR #16). La parte de USD/Calculadora BCV fue sustituida por el ADR #17.

---

## 🔨 En Progreso

*(Nada en progreso actualmente)*

---

## 📋 Backlog Inmediato

### Landing / producto

1. **C2** — Conectar "Únete a la Beta" a un formulario real (proveedor por decidir).
2. Open Graph + `og:image`, fuente self-hosted, README real (auditoría Q2/Q3/M6).

### Fase 1, Sprint 1 — Backend Core + Ledger Engine

1. **Inicializar backend:** `package.json` en `/backend` con Node.js + Express + TypeScript + Prisma 6 + Zod + Pino.
2. **Primera migración:** `prisma migrate dev --create-only`, pegar `prisma/constraints.sql` al final, aplicar. Seed de las cuentas `SYSTEM_FUNDING` y `SYSTEM_WITHDRAWAL_HOLD`.
3. **Motor del Libro Mayor (`ledger-service.ts`):**
   - `createP2PTransfer(senderId, receiverId, amountMinor, idempotencyKey, note?, visibility)`
   - `createDeposit(fundingRequestId)`, `holdWithdrawal(...)`, `settleWithdrawal(...)`, `releaseWithdrawal(...)`
   - `reconcileBalances()` → compara `balanceMinor` con la suma de `LedgerEntry`
   - `SELECT ... FOR UPDATE` de las cuentas en orden de `id`, dentro de `prisma.$transaction`
4. **Tests obligatorios:** suma cero, idempotencia, sin negativos (código + `CHECK`), concurrencia, conciliación.

---

## 📝 Historial de Handoffs

| Fecha | Agente | Tarea | Estado |
|---|---|---|---|
| 2026-11-13 | Antigravity (Gemini) | Fase 0: Landing Page + Simulador | ✅ Completada |
| 2026-11-15 | Antigravity (Gemini) | Setup infraestructura AI (.ai/, GEMINI.md, .cursor/) | ✅ Completada |
| 2026-11-16 | Claude (Opus 5.5) | Auditoría integral Landing + Demo → `.ai/AUDIT_LANDING_DEMO.md` | ✅ Completada |
| 2026-11-17 | Antigravity (Gemini) | Migración visual a paleta Navy / Cool White / Yellow Sun + mejoras UI | ✅ Sustituida por ADR #15 |
| 2026-11-17 | Antigravity | `PhoneSimulator.tsx` Monochrome Edition + Mini-Ledger interactivo | ✅ Completada (ADR #16) |
| 2026-11-17 | Antigravity | Vista Bimodal (Calculadora BCV ↔ Dividir Cuenta) | ✅ Calculadora retirada (ADR #17) |
| 2026-11-17 | Claude (Opus 5.5) | PRD definitivo + alineación de ARCHITECTURE/GEMINI con el PRD | ✅ Completada |
| 2026-11-17 | Claude (Opus 5.5) | Landing/demo solo Bs, paleta Obsidian, `schema.prisma` | ✅ Lista para revisión |
| 2026-11-18 | Antigravity (Claude Opus 5.5) | Simulador: referencia USD a tasa BCV + Calculadora BCV bimodal (ADR #19) | ✅ Lista para revisión |
| 2026-11-18 | Antigravity | Landing (Hero + Pitch Narrativo en 3 Actos) + Regla de velocidad para el PIN en `PhoneSimulator.tsx` (ADR #20) | ✅ Lista para revisión |
| 2026-11-18 | Claude (Opus 5.5) | Paleta Obsidian + Electric Blue y retiro del pitch de 3 actos (ADR #21) | ✅ Lista para revisión |
| 2026-11-20 | Antigravity | Integración de logotipo y favicons oficiales (`index.html`, `Navbar`, `Footer`, `PhoneSimulator`) | ✅ Lista para revisión |
