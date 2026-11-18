# Vaivén — Product Requirements Document (PRD)

| Campo | Valor |
|---|---|
| **Producto** | Vaivén — PWA fintech de pagos P2P sociales para Venezuela |
| **Versión** | 1.0 (MVP / Fase 1) |
| **Fecha** | 2026-11-17 |
| **Fuente** | `.ai/PRD_QA_BASE.md` (Q&A aprobado por los cofundadores, revisado) |
| **Estado** | Definitivo, con decisiones abiertas listadas en la §9 |

---

## 1. Resumen Ejecutivo

Vaivén redefine los pagos entre amigos en Venezuela al fusionar transferencias P2P gratuitas e instantáneas con un feed social interactivo, creando una experiencia financiera fluida, segura y con privacidad absoluta de los montos.

El MVP es una billetera en Bolívares (Bs) que permite enviar dinero entre usuarios al instante y sin comisión, compartir esas interacciones en un muro social que nunca revela montos, y entrar o sacar dinero real del sistema mediante Pago Móvil, con validación manual por parte de operadores.

---

## 2. Alcance

### 2.1 Fase 1 — MVP (obligatorio)

| # | Capacidad |
|---|---|
| F1-01 | Billetera independiente con saldo en Bolívares (Bs). |
| F1-02 | Motor contable de doble entrada con prevención estricta de saldos negativos. |
| F1-03 | Transferencias P2P instantáneas entre usuarios con 0% de comisión. |
| F1-04 | Muro social básico con privacidad estricta: nunca muestra montos. |
| F1-05 | Hub de Fondeo y Retiro: recargas y retiros vía Pago Móvil, procesados mediante un panel manual de operadores. |
| F1-06 | Autenticación por OTP (SMS/WhatsApp) y PIN transaccional de 6 dígitos. |

### 2.2 Fase 2 — Escalamiento (fuera del MVP)

Los siguientes elementos quedan **estrictamente excluidos** de la Fase 1:

- Split Bill (dividir una cuenta de forma automatizada).
- Bóvedas o metas de ahorro.
- Automatización del on-ramp/off-ramp (integración con APIs bancarias para Pago Móvil C2P o pasarelas cripto automáticas).
- Interfaz de cobro para comercios aliados (códigos QR).
- Billetera en moneda extranjera (USD/USDT), condicionada a la recepción del público.

---

## 3. Arquitectura y Stack Tecnológico

| Capa | Definición |
|---|---|
| **Cliente** | Progressive Web App (PWA). Genera las claves de idempotencia y recibe notificaciones push. |
| **Servidor** | Node.js. Logs estructurados con Pino. |
| **ORM** | Prisma ORM. Operaciones atómicas mediante `$transaction`. |
| **Base de datos** | PostgreSQL. Aplica las restricciones de integridad (`CHECK`, `UNIQUE`) y almacena el `AuditLog` inmutable. |
| **Transporte** | TLS 1.3 para todo el tráfico. |
| **Hashing** | Argon2id con salt único por usuario. |

### 3.1 Endpoints referenciados

| Endpoint | Propósito | Restricción clave |
|---|---|---|
| `GET /api/feed` | Alimenta el muro social. | Solo devuelve `senderAlias`, `receiverAlias`, `note`, `timestamp`. Excluye `amount` y `currency` a nivel de ORM. |
| Búsqueda de usuarios | Resolver el destinatario de un P2P. | Solo `@usuario` exacto o lista de amigos. Respuestas neutras. Rate limiting por IP. |
| Envío P2P | Ejecutar la transferencia. | Requiere cabecera `Idempotency-Key` (UUID) y firma con PIN. |

---

## 4. Motor Contable y Base de Datos

### 4.1 Moneda y tasas

- **RN-01.** En el MVP cada usuario tiene una única billetera en Bs. No hay saldo en USD ni envíos en USD.
- **RN-02.** El equivalente en USD de cualquier monto en Bs se muestra solo como referencia, calculado a la tasa oficial del Banco Central de Venezuela (BCV).
- **RN-03.** La tasa BCV del sistema se actualiza cada vez que cambia la tasa oficial.
- **RN-04.** En el MVP no hay conversión de saldos entre monedas. La tasa BCV se usa solo para mostrar equivalencias y para aplicar los umbrales expresados en USD (RN-17).

### 4.2 Libro mayor de doble entrada

- **RN-05.** Todo movimiento de dinero se ejecuta como una operación atómica (`$transaction` de Prisma). O se completa entera, o no ocurre.
- **RN-06.** Cada movimiento genera asientos en la tabla `LedgerEntry` (débito y crédito) cuya suma por moneda es exactamente cero.
- **RN-07.** Los asientos de `LedgerEntry` son inmutables: nunca se editan ni se eliminan. Las correcciones se hacen con asientos inversos.

### 4.3 Prevención de saldos negativos

- **RN-08.** Ninguna cuenta puede quedar con saldo negativo, ni siquiera ante un fallo de red o una vulnerabilidad en el código. La garantía vive en la base de datos:
  - La tabla `Account` mantiene un saldo materializado `balanceMinor` con la restricción `CHECK (balance_minor >= 0)`.
  - Solo el motor contable modifica `balanceMinor`, dentro de la misma transacción que inserta los asientos y con bloqueo de fila (`SELECT … FOR UPDATE`).
- **RN-09.** El libro mayor es la fuente de verdad. Un proceso de conciliación verifica que `balanceMinor` sea igual a Σ créditos − Σ débitos de cada cuenta. Cualquier diferencia se considera un descuadre contable.

### 4.4 Restricciones de base de datos

| Tabla | Restricción | Propósito |
|---|---|---|
| `Account` | `CHECK (balance_minor >= 0)` | Saldo nunca negativo (RN-08). |
| Recargas | `UNIQUE (banco, fecha, últimos 6 dígitos de referencia)` | Rechazo automático de referencias duplicadas (RN-14). |
| `LedgerEntry` | Inmutable | Trazabilidad contable (RN-07). |
| `AuditLog` | Inmutable | Auditoría de acciones (§7.4). |

---

## 5. Flujos de Usuario

### 5.1 Onboarding (KYC Nivel 0)

El onboarding busca la mínima fricción. El registro y el inicio de sesión dependen exclusivamente del número de teléfono, validado con un código OTP de 6 dígitos enviado por SMS o WhatsApp.

**Datos obligatorios:**

| Dato | Motivo |
|---|---|
| Teléfono validado por OTP | Identidad y acceso. |
| Cédula de Identidad | Cuadrar posteriormente los pagos móviles del usuario. |
| Alias único `@usuario` | Identificador público para recibir pagos. |
| PIN transaccional de 6 dígitos | Firma obligatoria de cualquier movimiento de dinero. |

Los usuarios finales no tienen contraseña: el acceso es solo con OTP.

### 5.2 Transferencia P2P

El envío es atómico y se completa en cinco pasos:

| Paso | Nombre | Comportamiento |
|---|---|---|
| 1 | **Búsqueda del destinatario** | El usuario entra a "Enviar" y escribe el `@usuario` exacto o lo elige de su lista de amigos. Si existe, se muestra su avatar y su nombre con los apellidos ocultos. Si no existe, la respuesta es neutra. No se puede buscar por teléfono ni por cédula. |
| 2 | **Definición** | El usuario escribe el monto en Bs (con su equivalente referencial en USD a tasa BCV), añade opcionalmente una nota o emoji para el muro y elige la privacidad: **Solo Amigos** (por defecto) o **Privado**. |
| 3 | **Validación** | Al presionar "Continuar", la PWA genera un UUID único (`Idempotency-Key`) y verifica de forma preliminar que hay saldo suficiente. El UUID se reutiliza en los reintentos de la misma operación; si cambian el destinatario o el monto, se genera uno nuevo. |
| 4 | **Firma** | Teclado numérico seguro para ingresar el PIN de 6 dígitos. |
| 5 | **Ejecución y comprobante** | El backend ejecuta el débito y el crédito de forma atómica. En menos de 300 ms la pantalla muestra un check de éxito con un número de referencia único (formato `VV-984321`) y el destinatario recibe una notificación push inmediata. |

**Reglas del flujo:**

- **RN-10.** Comisión P2P: 0%.
- **RN-11.** El backend es la autoridad final sobre el saldo; la verificación del frontend en el paso 3 es solo preliminar.

### 5.3 Hub de Fondeo — Recargas (On-Ramp)

1. El usuario hace un Pago Móvil a la cuenta de la empresa por fuera de la app.
2. En Vaivén registra: banco emisor, monto enviado, fecha, referencia y el capture del comprobante.
3. La solicitud entra a la bandeja del Backoffice (§7.3).
4. Uno o dos operadores la aprueban o rechazan según el monto (RN-17). Al aprobarse, el saldo se acredita mediante una transacción atómica.

- **RN-14.** La combinación (banco + fecha + últimos 6 dígitos de la referencia) es única en la base de datos. Cualquier intento de registrar una referencia ya procesada o pendiente, sea del mismo usuario o de otro, se rechaza de inmediato.

### 5.4 Hub de Fondeo — Retiros (Off-Ramp)

1. El usuario indica su cuenta bancaria o sus datos de Pago Móvil de destino y el monto.
2. Firma con su PIN de 6 dígitos.
3. La solicitud queda en estado **"En proceso"** y el monto se reserva de inmediato, así que deja de estar disponible en su saldo.
4. Uno o dos operadores la aprueban o rechazan según el monto (RN-17).

- **RN-15.** En el MVP no hay retiros a wallets cripto.
- **RN-16.** Si un retiro se rechaza, el monto reservado se devuelve al usuario mediante un asiento inverso.

---

## 6. Muro Social y Privacidad

### 6.1 Principio rector

La privacidad de los montos **no** depende de ocultar elementos en el frontend (CSS o React). Se garantiza en el servidor: el endpoint `GET /api/feed` está programado a nivel de Prisma ORM para excluir de forma absoluta los campos `amount` y `currency`.

**Contrato de respuesta del feed:**

| Campo | Incluido |
|---|---|
| `senderAlias` | ✅ |
| `receiverAlias` | ✅ |
| `note` (incluye el emoji) | ✅ |
| `timestamp` | ✅ |
| `amount` | ❌ Nunca |
| `currency` | ❌ Nunca |

El muro se lee como un feed de interacciones ligeras, por ejemplo: *"Manuel pagó a Pedro 🍕 cena pizzas"*.

### 6.2 Visibilidad por transacción

El usuario elige la visibilidad de cada transacción antes de firmar con el PIN:

| Opción | Quién la ve |
|---|---|
| **Solo Amigos** (por defecto) | La transacción y su nota aparecen únicamente en el feed de los usuarios que son amigos mutuos del emisor y del receptor. |
| **Privado** | No aparece en ningún muro social. Solo es visible en el historial personal del emisor y del receptor. |

- **RN-12.** En el MVP no existe la visibilidad pública.
- **RN-13.** Los montos y la moneda no se exponen en el feed bajo ninguna configuración.

---

## 7. Seguridad y Backoffice

### 7.1 Autenticación y PIN

- El PIN transaccional y las credenciales del backoffice se almacenan con **Argon2id** y un salt único por usuario.
- **Política de bloqueo del PIN:**

| Intentos fallidos consecutivos | Consecuencia |
|---|---|
| 3 | Bloqueo temporal de 15 minutos. |
| 5 | PIN revocado y cuenta bloqueada. Para recuperarla: validar un OTP en el teléfono asociado y crear un PIN nuevo. |

### 7.2 Privacidad de datos y anti-enumeración

- **En tránsito:** TLS 1.3 para todos los datos.
- **En reposo:** la cédula y el número de teléfono se cifran a nivel de columna (ej. `pgcrypto` o cifrado en la aplicación). Para poder buscarlos sin descifrarlos se guarda un hash determinístico (*blind index*).
- **Anti-enumeración:**
  - La búsqueda nunca responde "Usuario no encontrado".
  - Solo se busca por `@usuario` exacto o en la lista de amigos propios.
  - Ante escaneos masivos de teléfonos o cédulas, la API responde con códigos de error neutros y aplica rate limiting por IP.

### 7.3 Resiliencia de red e idempotencia

Dada la inestabilidad del internet en Venezuela, todo envío viaja con una cabecera `Idempotency-Key` (UUID generado por la PWA, §5.2 paso 3). El backend verifica esa llave antes de procesar. Si ya procesó ese UUID, ignora la nueva petición y devuelve el comprobante de éxito original. Resultado: cero cobros duplicados aunque el usuario presione "Enviar" varias veces.

### 7.4 Regla de Cuatro Ojos

- **RN-17.** Aprobación de recargas y retiros según el monto, expresado en USD a tasa BCV:

| Monto de la solicitud | Aprobación requerida |
|---|---|
| Hasta $50 | 1 operador. |
| Más de $50 | 2 operadores distintos, o 1 administrador de alto rango. |

### 7.5 Backoffice — Panel de operadores

El panel requiere como mínimo tres vistas:

| Vista | Función |
|---|---|
| **Bandeja de entrada en tiempo real** | Solicitudes de recarga y retiro ordenadas por antigüedad (FIFO). |
| **Visor de comprobantes** | Comparar rápidamente el capture enviado por el usuario contra el saldo bancario real de la empresa. |
| **Resolución rápida** | Botones de Aprobar y Rechazar (con lista desplegable de motivos) que ejecutan la transacción atómica en un clic. |

### 7.6 Auditoría y monitoreo

- **Base de datos:** tabla inmutable `AuditLog`. Cada registro guarda:
  - ID del responsable.
  - IP.
  - User-Agent.
  - Acción (ej. `APPROVE_FUNDING`).
  - JSON con el estado "antes" y "después" del registro modificado.
- **Servidor:** logs estructurados con Pino para rastrear anomalías de la base de datos sin afectar el rendimiento.

---

## 8. Métricas, Criterios de Éxito y Lanzamiento

### 8.1 Criterios de éxito del MVP

| Tipo | Criterio |
|---|---|
| **Técnico** | Cero descuadres contables en el libro mayor durante 30 días de operación continua. |
| **Técnico** | Latencia del P2P menor a 300 ms. |
| **Negocio** | Tiempo promedio de procesamiento de recargas y retiros manuales menor a 10 minutos (SLA). |
| **Negocio** | Retener activamente al grupo beta sin incidentes de seguridad. |

### 8.2 Métricas operativas

| Métrica | Meta |
|---|---|
| Tiempo promedio de resolución de tickets por operador (TAT) | < 5 minutos (meta interna, por debajo del SLA de 10 minutos). |
| Latencia de la API en el P2P | Medida en milisegundos (criterio: < 300 ms). |
| Tasa de éxito de conversión de usuarios por OTP | Monitoreo continuo. |

### 8.3 Estrategia de beta cerrada

La beta es cerrada y sin un número fijo de usuarios. Los participantes son pocos y se seleccionan de los círculos de máxima confianza de los fundadores:

- compañeros de desarrollo;
- círculo íntimo de amistades;
- líderes y jugadores de comunidades de tenis de mesa y gaming.

El objetivo es obtener retroalimentación honesta y tolerancia a los bugs iniciales.

---

## 9. Decisiones Abiertas

Puntos que el documento base deja sin resolver y que necesitan confirmación de los cofundadores:

| # | Tema | Asunción vigente en este PRD |
|---|---|---|
| D-01 | Cómo se mide la latencia de 300 ms (promedio o percentil). | Sin definir. |
| D-02 | Alcance de "amigos mutuos" en la visibilidad Solo Amigos. | Usuarios que son amigos del emisor **y** del receptor a la vez. |
| D-03 | Flujo del sistema de amistad (solicitud y aceptación). | Sin definir. Es requisito para la visibilidad Solo Amigos. |
| D-04 | Composición de la clave única de recargas. | Banco + fecha + últimos 6 dígitos de la referencia. |
| D-05 | Tratamiento del monto exacto de $50 en la Regla de Cuatro Ojos. | Se aprueba con 1 operador. |
