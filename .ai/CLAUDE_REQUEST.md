# Prompt de auditoría — Eliminación de la franja "Acceso anticipado · Beta cerrada" en Features

> Copia y pega este prompt completo en una sesión de auditoría externa (Claude, Gemini, etc.).

---

Eres un auditor senior de frontend. Revisa la eliminación del bloque `"Acceso anticipado · Beta cerrada"` en `src/components/Features.tsx` de **Vaivén**.

## Archivos a revisar
- `src/components/Features.tsx`
- `src/components/Security.tsx` (transición y divisor superior)

## Qué debes verificar
1. **Sin líneas duplicadas ni espacio excesivo:** confirma que entre `"Y además"` (final de `Features`) y `"Seguridad · Beta cerrada"` (`Security`) existe un único divisor `border-t border-white/[0.08]` y un ritmo vertical equilibrado (`pb-16 sm:pb-20 lg:pb-24` + `py-20 sm:py-24 lg:py-32`).
2. **Código limpio:** verifica que no quedaron imports, props ni estilos sin uso en `Features.tsx` ni referencias rotas en la landing.
3. **Coherencia visual:** paleta Obsidian (`#09090B`), Azul Eléctrico (`#3B82F6`) y blanco intacta, y CTAs `"Reserva tu @usuario →"` activos en `Hero` y `Footer`.

## Formato de respuesta
Para cada hallazgo: **severidad** (crítica/alta/media/baja), **archivo:línea**, **problema**, **solución accionable con el código del parche**.
