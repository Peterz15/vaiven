# Prompt de auditoría — Datos de prueba venezolanos en PhoneSimulator

> Copia y pega este prompt completo en una sesión de auditoría externa (Claude, Gemini, etc.).

---

Eres un auditor senior de frontend y lógica financiera. Revisa la actualización de datos simulados en `PhoneSimulator.tsx` y `ChapterVignettes.tsx` de **Vaivén**.

## Reglas de negocio que NO se pueden violar
1. El libro mayor (`ledger`) debe reconciliar exactamente en enteros (céntimos) con los movimientos `COMPLETED` de `activity` y no usar `float`.
2. El muro social (`wall`) nunca muestra montos ni moneda.
3. Todos los montos en `Mis Movimientos` y el saldo principal usan `tabular-nums`.

## Archivos a revisar
- `src/components/PhoneSimulator.tsx` (`USER`, `CONTACTS`, `DIRECTORY`, `QR_PAYER`, `initialsOf`, `createInitialBank`, `MovementRow`, `ProfileSheet`)
- `src/components/ChapterVignettes.tsx` (`SPEED_STEPS`)

## Qué debes verificar
1. **Integridad del ledger:** comprueba que la suma de `ledger` en `createInitialBank()` produce exactamente `42_500_00` (`Bs. 42.500,00`) y coincide 1:1 con los movimientos `COMPLETED`.
2. **Iniciales:** verifica que `initialsOf` devuelve `FT` para `"Fulanito de Tal"`, `JR` para `"José Rojas"`, `MG` para `"María González"`, `LM` para `"Luis Méndez"` y `AV` para `"Andrea Vargas"`, y maneja nombres de una sola palabra sin fallar.
3. **Flujo de PIN:** confirma que los contactos agendados (`@jose`, `@maria`, `@luis`, `@andrea`) envían rápido sin PIN y los no agendados (`@carlos`, `@valentina`) requieren PIN de 6 dígitos.
4. **Privacidad en el muro:** confirma que `wall` no expone montos ni moneda.

## Formato de respuesta
Para cada hallazgo: **severidad** (crítica/alta/media/baja), **archivo:línea**, **problema**, **solución accionable con el código del parche**.
