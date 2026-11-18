# Vaivén — Documento Base de Preguntas y Respuestas (revisado)

> **Origen:** `Question - PDR.pdf` (aprobado por los cofundadores).
> **Revisión:** 2026-11-17 — Claude (Opus 5.5). Se corrigieron contradicciones internas y errores técnicos. Cada cambio está marcado con **[REV-n]** y explicado en el *Registro de cambios* al final. Los puntos que requieren una decisión de los cofundadores están marcados con **[POR CONFIRMAR]** y no se resolvieron inventando datos.

---

## 1. Visión del Producto y Alcance (Scope)

*¿Qué estamos construyendo exactamente y qué no entra en esta primera versión (MVP)?*

### Propuesta de Valor Única

> "Vaivén redefine los pagos entre amigos en Venezuela al fusionar transferencias P2P gratuitas y al instante con un feed social interactivo, creando una experiencia financiera fluida, segura y con privacidad absoluta de los montos."

### Alcance por Fases (MVP vs. Fase 2)

**Obligatorias para el MVP (Fase 1):**

- Billetera independiente (saldos en Bs).
- Motor contable de doble entrada con prevención estricta de saldos negativos.
- Transferencias P2P instantáneas entre usuarios (0% comisión).
- Muro social básico con privacidad estricta (sin montos).
- Hub de Fondeo y Retiro: procesamiento de recargas y retiros a través de un panel manual de operadores (validación de Pago Móvil).
- Autenticación OTP por SMS/WhatsApp y seguridad mediante PIN transaccional de 6 dígitos.

**Postergado estrictamente para la Fase 2 (Escalamiento):**

- El "Split Bill" (dividir cuenta de forma automatizada).
- Las "Bóvedas" o metas de ahorro.
- Automatización de on-ramp/off-ramp (ej. integración con API de bancos para Pago Móvil C2P o pasarelas cripto automáticas).
- Interfaz de cobro para comercios aliados (códigos QR).
- **[REV-1]** Billetera en moneda extranjera (USD/USDT), sujeta a la recepción del público.

### Criterios de Éxito del MVP

- **Técnico:** mantener cero descuadres contables en el libro mayor durante 30 días de operaciones continuas y lograr una latencia menor a 300 ms en el P2P. **[POR CONFIRMAR]** si los 300 ms se miden como promedio o como percentil (p95/p99).
- **Negocio:** procesar todas las operaciones de recarga y retiro manuales (on-ramp/off-ramp) en un tiempo promedio inferior a 10 minutos (SLA), logrando retener activamente al grupo beta sin incidentes de seguridad. **[REV-2]** La meta operativa interna de los operadores es < 5 minutos (ver §6); el SLA comprometido es < 10 minutos.

---

## 2. Lógica Financiera y Motor Contable (Core Business)

*¿Cómo se maneja, calcula y protege el dinero dentro del sistema?*

### Billetera

**[REV-1]** En el MVP cada usuario tiene una única billetera en Bolívares (Bs). No existe saldo en USD ni se puede enviar en USD. Más adelante, dependiendo de la recepción del público, se evaluará agregar una billetera en moneda extranjera (USD/USDT).

El equivalente en USD de cada bolívar que pase por Vaivén se muestra **solo como referencia informativa**, calculado a la tasa oficial del BCV (Banco Central de Venezuela).

### Motor Contable

La integridad se garantiza con operaciones atómicas mediante el método `$transaction` de Prisma ORM. Todo movimiento genera asientos inmutables en la tabla `LedgerEntry` (débito y crédito que suman cero exacto por cada moneda). **[REV-3]** Los asientos nunca se editan ni se eliminan; las correcciones se hacen con asientos inversos.

**[REV-4]** La prevención de saldos negativos se fuerza al nivel más bajo posible, en la base de datos PostgreSQL, de modo que una cuenta no pueda quedar en rojo aunque haya un fallo de red o una vulnerabilidad en el código. Como el saldo se deriva del libro mayor (no se edita a mano) y una restricción `CHECK` de PostgreSQL solo puede validar columnas de la propia fila, el mecanismo es:

- La tabla `Account` mantiene un saldo materializado (`balanceMinor`) con la restricción `CHECK (balance_minor >= 0)`.
- Ese campo **solo** lo modifica el motor contable, dentro de la misma transacción que inserta los `LedgerEntry`, con bloqueo de fila (`SELECT … FOR UPDATE`).
- El libro mayor sigue siendo la fuente de verdad: un proceso de conciliación verifica que `balanceMinor` = Σ créditos − Σ débitos de cada cuenta. Cualquier diferencia cuenta como descuadre contable (criterio de éxito §1).

### Conversión y Tasas de Cambio

**[REV-1]** El equivalente en USD de cada bolívar se calcula a la tasa oficial del BCV y se actualiza cada vez que cambie la tasa oficial. En el MVP no hay conversión de saldos entre monedas; la tasa solo se usa para mostrar equivalencias y para aplicar los umbrales expresados en USD (ver §4).

---

## 3. Experiencia de Usuario y Flujos (UX / UI Flow)

*¿Cómo interactúa el usuario con la plataforma de forma intuitiva y sin fricciones?*

### Autenticación y Onboarding

El onboarding (Nivel 0 de KYC) requiere fricción mínima: el registro y el inicio de sesión están atados exclusivamente al número de teléfono, validado mediante un código OTP de 6 dígitos enviado por SMS/WhatsApp. Los datos estrictamente obligatorios son: teléfono validado, Cédula de Identidad (obligatoria para cuadrar los pagos móviles posteriormente) y la creación de un alias único (`@usuario`). **[REV-5]** Durante el onboarding el usuario también crea su PIN transaccional de 6 dígitos, necesario para firmar cualquier movimiento de dinero.

### Flujo Transaccional P2P

El flujo transaccional P2P está diseñado para ser atómico y sin fricciones, y se ejecuta en 5 pasos:

1. **Búsqueda (destinatario):** el usuario entra a la vista "Enviar" y escribe el `@usuario` exacto del destinatario, o lo elige de su lista de amigos. **[REV-6]** No se busca por número de teléfono ni por cédula (regla anti-enumeración, §5). Si el alias existe, se muestra su avatar y su nombre con los apellidos ocultos. Si no existe, la respuesta es neutra (§5).
2. **Definición (monto):** **[REV-1]** el usuario escribe el monto en Bs (se muestra su equivalente referencial en USD a tasa BCV), añade de forma opcional una nota o emoji para el muro social y elige la privacidad de la transacción (Solo Amigos o Privado, §3 Muro Social).
3. **Validación (idempotencia y saldo):** al presionar "Continuar", la PWA genera un UUID único para la transacción (`Idempotency-Key`) y el frontend verifica de forma preliminar si hay saldo suficiente. **[REV-7]** Ese UUID se reutiliza en todos los reintentos de esa misma operación; si el usuario cambia el destinatario o el monto, se genera uno nuevo.
4. **Firma (PIN de seguridad):** se despliega un teclado numérico seguro donde el usuario ingresa su PIN transaccional de 6 dígitos.
5. **Ejecución y comprobante:** el backend procesa el débito y el crédito de forma atómica. En menos de 300 ms la pantalla muestra un check de éxito con un número de referencia único (ej. `VV-984321`) y el destinatario recibe una notificación push inmediata.

### Muro Social y Privacidad

La regla de oro de privacidad no depende de ocultar elementos en el frontend (CSS o React). El endpoint que alimenta el muro social (`GET /api/feed`) está programado a nivel de Prisma ORM para excluir de forma absoluta los campos `amount` y `currency`. El servidor solo envía al cliente: `senderAlias`, `receiverAlias`, `note` y `timestamp`. **[REV-8]** El emoji forma parte de `note`.

El muro social se lee como un feed de interacciones ligeras (ej. *"Manuel pagó a Pedro 🍕 cena pizzas"*). El usuario tiene control total sobre cada transacción mediante dos opciones de privacidad, seleccionables antes de firmar con el PIN:

1. **Solo Amigos (por defecto):** la transacción y la nota son visibles únicamente en el feed de los usuarios que sean amigos mutuos del emisor y del receptor. **[POR CONFIRMAR]** "Amigos mutuos" se interpreta como: usuarios que son amigos **a la vez** del emisor y del receptor. Si la intención era "amigos del emisor **o** del receptor", hay que corregirlo.
2. **Privado:** la transacción no aparece en ningún muro social y solo es visible en el historial personal del emisor y del receptor.

**[REV-9]** En el MVP no existe la visibilidad "Pública".

**[POR CONFIRMAR]** La regla "Solo Amigos" requiere un sistema de amistad (solicitud/aceptación). Su flujo no está definido en este documento.

---

## 4. Operativa de Recargas y Retiros (On-Ramp / Off-Ramp)

*Al tratarse de una fase inicial con operativa híbrida/manual, ¿cómo se gestiona el dinero real fuera de la app?*

### Gestión de Recargas

El usuario introduce el banco emisor, el monto enviado, la fecha y la referencia del Pago Móvil, **[REV-10]** y adjunta el capture del comprobante (que el operador revisa en el Visor de Comprobantes). Para evitar duplicados, la base de datos tiene una restricción `UNIQUE` compuesta por **(Banco + Fecha + Últimos 6 dígitos de la Referencia)**. Si otro usuario (o el mismo por error) intenta registrar una referencia ya procesada o pendiente, la base de datos la rechaza de inmediato.

**[REV-11] [POR CONFIRMAR]** En el PDF, la imagen de la página 3 dice "(Banco + Últimos 6 dígitos de Referencia)" y el texto incrustado dice "(Banco + Fecha + Últimos 6 dígitos de Referencia)". Se adoptó la versión **con Fecha**, porque sin ella dos pagos legítimos de días distintos con los mismos 6 últimos dígitos chocarían.

### Gestión de Retiros y Regla de "Cuatro Ojos"

El usuario introduce su cuenta bancaria o datos de Pago Móvil de destino **[REV-12]** (en el MVP no hay retiros a wallets cripto), el monto, y firma con su PIN de 6 dígitos. La transacción queda "En proceso".

**Regla de Cuatro Ojos:** **[REV-13]** las recargas y los retiros de hasta $50 (o su equivalente en Bs a tasa BCV) requieren la aprobación de un (1) solo operador. Toda solicitud superior a $50 requiere obligatoriamente la validación digital de dos (2) operadores distintos, o de un administrador de alto rango, antes de ejecutarse. **[POR CONFIRMAR]** El PDF decía "menores a $50" y "superior a $50", lo que dejaba sin regla el monto exacto de $50; se asignó al nivel de 1 operador.

**[REV-14]** Al solicitar un retiro, el monto se reserva de inmediato (sale del saldo disponible) para que no se pueda gastar mientras está "En proceso". Si se rechaza, se devuelve mediante un asiento inverso.

### Panel de Operadores (Backoffice)

El Backoffice requiere 3 vistas mínimas:

1. **Bandeja de entrada en tiempo real:** lista de solicitudes de recarga/retiro ordenadas por antigüedad (FIFO).
2. **Visor de comprobantes:** pantalla para comparar rápidamente el capture del usuario contra el saldo bancario real de la empresa.
3. **Botones de resolución rápida:** acción de Aprobar o Rechazar (con una lista desplegable de motivos) que ejecuta la transacción atómica en un clic.

---

## 5. Seguridad, Privacidad y Cumplimiento

*¿Cómo blindamos la plataforma contra fraudes, ataques de red y brechas de datos?*

### Seguridad Transaccional y Autenticación

**[REV-15]** El PIN transaccional (y las credenciales del backoffice) se almacenan con **Argon2id**, un algoritmo de hashing resistente a ataques de fuerza bruta, con un salt único por usuario. Los usuarios finales no tienen contraseña: inician sesión con OTP.

**Política de bloqueo:** tras 3 intentos fallidos del PIN, la cuenta sufre un bloqueo temporal de 15 minutos. Al 5.º intento fallido consecutivo, el PIN se revoca y la cuenta pasa a estado bloqueado; para recuperarla hay que validar un OTP en el teléfono asociado y crear un PIN nuevo.

### Privacidad de Datos y Anti-Enumeración

Todos los datos viajan cifrados con TLS 1.3. **[REV-16]** En reposo (PostgreSQL), la cédula y los números de teléfono se almacenan cifrados (cifrado a nivel de columna, ej. `pgcrypto` o cifrado en la aplicación). Para poder buscarlos sin descifrarlos (ej. login por teléfono) se guarda además un hash determinístico (*blind index*). PostgreSQL no cifra columnas "nativamente" por sí solo.

**Anti-enumeración:** el endpoint de búsqueda no devuelve alertas de "Usuario no encontrado". Las búsquedas para el P2P se hacen escribiendo el `@usuario` exacto o eligiendo de la lista de amigos propios. Si alguien escanea masivamente números de teléfono o cédulas en la API, el sistema responde con códigos de error neutros y aplica rate limiting (límite de peticiones) por IP.

### Resiliencia de Red e Idempotencia

Para lidiar con el internet inestable de Venezuela, la PWA genera un identificador único (UUID) para cada operación de envío **[REV-7]** (al presionar "Continuar", §3). Esta `Idempotency-Key` viaja en las cabeceras (headers) de la petición. Si la red del usuario se cae y este presiona "Enviar" varias veces, el backend verifica primero esa llave. Si ya procesó ese UUID, ignora la nueva petición y devuelve el comprobante de éxito original, garantizando cero cobros duplicados.

---

## 6. Métricas y Plan de Lanzamiento (Rollout)

*¿Cómo mediremos el rendimiento y el comportamiento de los primeros usuarios?*

### Estrategia de Beta Cerrada y Métricas Clave

No hay un número fijo de usuarios. Serán pocos, seleccionados estratégicamente de círculos sociales de máxima confianza **[REV-17]** de los fundadores (compañeros de desarrollo, círculo íntimo de amistades, y líderes/jugadores de comunidades de tenis de mesa y gaming), para garantizar retroalimentación honesta y tolerancia a los bugs iniciales.

**Métricas a monitorear:**

- Tiempo promedio de resolución de tickets por los operadores (TAT, Turnaround Time). Meta: < 5 min. **[REV-2]**
- Latencia de la API en el P2P (milisegundos).
- Tasa de éxito de la conversión de usuarios por OTP.

### Monitoreo Técnico y Auditoría

A nivel de base de datos se usa una tabla inmutable `AuditLog` que registra: ID del responsable, IP, User-Agent, acción (ej. `APPROVE_FUNDING`) y un JSON con el "antes" y el "después" del registro modificado. A nivel de servidor (Node.js) se usa **Pino** para emitir logs estructurados que rastrean anomalías de la base de datos sin afectar el rendimiento de la aplicación. **[REV-18]**

---

## Registro de cambios

| Id | Sección | Problema en el original | Corrección |
|---|---|---|---|
| REV-1 | §1, §2, §3 | **Contradicción:** §2 dice "solo trabajaremos con Bs", pero el paso 2 del P2P dice "selecciona desde qué saldo enviará (Bs o USD)". | MVP solo en Bs. USD solo como equivalencia referencial a tasa BCV. Billetera USD/USDT se mueve a Fase 2. |
| REV-2 | §1, §6 | Dos metas distintas para lo mismo: "SLA promedio < 10 min" vs "TAT meta < 5 min". | Se aclara: < 10 min es el SLA comprometido y < 5 min es la meta operativa interna. |
| REV-3 | §2 | No se decía qué pasa cuando hay que corregir un asiento. | Asientos nunca se editan; correcciones con asientos inversos (alineado con `ARCHITECTURE.md`). |
| REV-4 | §2 | **Error técnico:** `CHECK (balance >= 0)` no puede validar un saldo que se deriva de sumar filas de `LedgerEntry`, y `ARCHITECTURE.md` prohíbe una columna de saldo editable. | Saldo materializado `balanceMinor` con `CHECK`, modificado solo por el motor contable en la misma transacción, con conciliación contra el ledger. Requiere actualizar `ARCHITECTURE.md`. |
| REV-5 | §3 | El onboarding no mencionaba cuándo se crea el PIN, aunque es obligatorio para enviar. | Se añade la creación del PIN al onboarding. |
| REV-6 | §3, §5 | **Contradicción:** el paso 1 del P2P permitía buscar por teléfono y validar existencia en tiempo real; §5 lo prohíbe (anti-enumeración). | Búsqueda solo por `@usuario` exacto o lista de amigos; respuesta neutra si no existe. |
| REV-7 | §3, §5 | **Contradicción:** el UUID se genera "al presionar Continuar" (§3) vs "al abrir la pantalla de enviar" (§5). | Se adopta "al presionar Continuar", reutilizado en reintentos, nuevo si cambian destinatario o monto. |
| REV-8 | §3 | El feed solo envía `note`, pero el usuario puede añadir emoji. Además el campo se llamaba `currencyId`, que no existe en el schema (`currency`). | Emoji forma parte de `note`; campo renombrado a `currency`. |
| REV-9 | §3 | `ARCHITECTURE.md` define `Visibility.PUBLIC`; el PRD solo define dos opciones. | Se explicita que no hay visibilidad pública en el MVP. |
| REV-10 | §4 | El Visor de Comprobantes compara "el capture del usuario", pero el flujo de recarga no pedía capture. | Se añade la carga del capture y la fecha al formulario de recarga. |
| REV-11 | §4 | Discrepancia en el PDF entre la imagen y el texto sobre la clave `UNIQUE`. | Se adopta la versión con Fecha. Por confirmar. |
| REV-12 | §4 | Retiro "a cuenta bancaria (o wallet)", pero el MVP es solo Bs y sin pasarelas cripto. | Retiro solo a cuenta bancaria / Pago Móvil. |
| REV-13 | §4 | "Menores a $50" y "superior a $50" dejaban sin regla el monto exacto de $50. "Su equivalente" no decía a qué tasa. | ≤ $50 → 1 operador; > $50 → 2 operadores o admin; equivalencia a tasa BCV. Por confirmar. |
| REV-14 | §4 | No se decía qué pasa con el saldo mientras un retiro está "En proceso" (riesgo de doble gasto). | Reserva inmediata del monto; devolución con asiento inverso si se rechaza (alineado con `ARCHITECTURE.md §6.C`). |
| REV-15 | §5 | Se mencionaban "contraseñas", pero el login es solo OTP. | PIN + credenciales del backoffice con Argon2id; usuarios finales sin contraseña. |
| REV-16 | §5 | PostgreSQL no cifra columnas "nativamente"; además, si el teléfono está cifrado no se puede buscar por él sin un índice auxiliar. | Cifrado a nivel de columna + *blind index*. |
| REV-17 | §6 | "Tus comunidades" (segunda persona, no apto para un PRD). | "De los fundadores". |
| REV-18 | §6 | "Pino o Winston": una decisión abierta en un documento definitivo. | Se elige Pino (más liviano, JSON nativo). Cambiar si los cofundadores prefieren Winston. |

### Impacto en el repositorio (fuera del alcance de este documento)

- `ARCHITECTURE.md` describe una **billetera dual Bs + USD**, conversión con `RateQuote`, visibilidad `PUBLIC` y la regla de "cuatro ojos" solo para retiros. Todo eso diverge de este documento y hay que alinearlo.
- La landing actual vende "Pago Móvil, pero con **dólares**" y la demo envía en USD. Con un MVP solo en Bs, ese mensaje promete algo que el producto no tendrá en la Fase 1.
