# Modelo de datos — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Nivel:** L3. **Estado:** diseño propuesto, sin DDL/DML aplicado. [Metadata real](../../handoffs/007-alta-compania-chat/evidence/DEV-metadata-plan-20261207.md).

## Compañía general existente

| Campo | Contrato físico y regla |
|---|---|
| Id | uniqueidentifier NOT NULL, PK existente, default newsequentialid(); no lo acepta el cliente como dato de alta |
| Code | nvarchar(50) NOT NULL; «obligatorio, máximo50 unidades UTF-16, recortar U+0020 de extremos, conservar escritura» |
| Name | nvarchar(100) NOT NULL; «obligatorio, máximo100 unidades UTF-16, recortar U+0020 de extremos, conservar escritura» |
| IsActive | bit NOT NULL, default1; «compañía nueva activa» |
| CreatedAt | datetime2(7) NOT NULL, default sysutcdatetime(); conservar comportamiento |
| FaroCodeKey, propuesto | calculada PERSISTED a partir de LTRIM(RTRIM(Code)), nvarchar(50), CI_AS explícita |
| FaroNameKey, propuesto | calculada PERSISTED a partir de LTRIM(RTRIM(Name)), nvarchar(100), CI_AS explícita |

Code y Name usan `SQL_Latin1_General_CP1_CI_AS`. Cada clave canónica tendrá índice
único global; no hay filtro de actividad. Se conserva UQ original Code. No cambiar
las columnas existentes ni sus valores; índices nuevos no implican limpieza.
Rechazar vacío después del recorte y entradas que no representen datos de texto
válidos; no truncar ni convertir a mayúsculas. DATALENGTH/2 después de recortar
define el límite UTF-16; no confundir caracteres visibles con capacidad SQL.

## MARVIRTUAL.CompanyRegistrationViews, propuesta

| Campo | Regla |
|---|---|
| ViewId | GUID opaco generado por servidor, PK |
| OperatorUserId / OperatorApplicationId | GUID de identidad de servidor, no del cuerpo cliente |
| ConversationId | GUID de conversación propia; no FK que bloquee la poda actual de historial |
| ClientViewNonce | GUID de la apertura; estable al reintentar esa apertura, nuevo al volver a abrir/cambiar conversación |
| IsCurrent | bit; solo una vista vigente por operador/aplicación/conversación |

Unicidad de operador/aplicación/nonce hace idempotente OPEN_VIEW aun si la primera
respuesta se perdió. Índice único filtrado de operador/aplicación/conversación
cuando IsCurrent=1. Una vista anterior nunca vuelve a vigente por un reintento.
El nonce es identificador, no autorización. Otra pestaña de la misma conversación
abre una vista nueva e invalida las propuestas pendientes anteriores.

## MARVIRTUAL.CompanyRegistrationOperations, propuesta

| Campo | Regla |
|---|---|
| OperationId | GUID opaco de servidor, PK; no es el Id de compañía |
| ViewId | FK a la vista, sin borrado en cascada |
| ClientRequestId | GUID estable del mismo inicio; único por ViewId para BEGIN idempotente |
| Revision | int positivo; cambia al procesar cambios de datos, incluso si invalidan un campo |
| State | CAPTURING, READY, CANCELLED, COMMITTED o EXPIRED |
| IsPending | bit consistente con State; único ViewId donde IsPending=1 |
| Code / Name | nvarchar(50/100) NULL durante captura; solo valores válidos. Un campo inválido se limpia sin perder el otro válido |
| CodeErrorCode / NameErrorCode | nvarchar(32) NULL; persisten el error por campo para GET/status sin conservar texto inválido. Code admite FIELD_REQUIRED/FIELD_TOO_LONG/CODE_EXISTS; Name admite FIELD_REQUIRED/FIELD_TOO_LONG/NAME_EXISTS, además de NULL; CHECK allowlist independiente |
| ExpiresAtUtc | datetime2(7), 15min desde BEGIN según reloj SQL; no renovación silenciosa |
| CompanyId | GUID interno nullable; solo COMMITTED, apunta a la compañía creada |
| ResultCode / ResultName | copia exacta de resultado COMMITTED, recuperable; no datos tomados de un reintento |

Actor/aplicación/conversación se obtienen de la vista asociada y se comprueban
contra identidad real en cada acción. COMMITTED conserva resultado y no caduca
para idempotencia. No eliminar vistas con operaciones ni resultados por rutina.
No son registros de auditoría: solo estado mínimo para vigencia y reintentos.

**Concreción de implementación, 2026-12-07, SDD-007-053:** los errores por campo
ya exigidos en el contrato también se recuperan tras recarga. Corregir un campo
actualiza su error y conserva el dato/error del otro cuando no fue modificado.
READY y COMMITTED requieren ambos errores NULL. Estas columnas son estado
operativo de la propuesta y no agregan una bitácora ni cambian el contrato HTTP.

## Máquina de estados y reglas transaccionales

| Acción | Estado/condición de entrada | Efecto permitido |
|---|---|---|
| OPEN_VIEW | autorización y conversación propia; nonce nuevo | vista nueva vigente; anteriores dejan de ser actuales y sus pendientes EXPIRED |
| OPEN_VIEW reintentado | nonce ya conocido | mismo resultado; si es antigua, indicar vista no vigente sin invalidar la nueva |
| BEGIN | vista vigente, requestId nuevo | expira propuesta pendiente anterior de esa vista y crea CAPTURING, revisión1 |
| BEGIN reintentado | mismo view/requestId | misma operación/estado; nunca recrea ni reinicia otra propuesta |
| UPDATE | CAPTURING o READY, vista vigente, no expirada y revisión exacta | invalida resumen previo, aumenta revisión, valida cada campo; conserva el otro válido; READY solo con ambos válidos y libres |
| GET | identidad/propiedad | estado actual o resultado COMMITTED; no crea compañía |
| ACCEPT | READY, vista vigente, revisión exacta, no expirada | revalida acceso/datos/ambas claves; crea compañía y COMMITTED en la misma transacción |
| ACCEPT reintentado | COMMITTED, misma operación/revisión/propiedad y acceso actual | mismo resultado durable, sin nueva escritura de compañía, aun si expiró/cambió la vista |
| REJECT | READY o CAPTURING vigente y revisión exacta | CANCELLED, sin compañía |
| REJECT reintentado | CANCELLED propio | mismo resultado; no revive |
| REJECT después de commit | COMMITTED | informa resultado ya confirmado, nunca cancelación sin guardar |
| Caducidad/vista reemplazada | pendiente | EXPIRED; exige nuevo inicio/resumen |

Parámetros Code/Name del SP serán nvarchar(max) antes de validar longitud, para
que el transporte no trunque a50/100. API extrae formato/HasCode/HasName; SP
decide validez, duplicados y transición. Si una colisión aparece al confirmar,
se invalida el resumen y se conserva el campo válido; el manejo posterior a
rollback usa revisión condicional para no borrar cambios concurrentes.

SP único propuesto `MARVIRTUAL.Chat_CompanyRegistration`, acciones allowlist.
Orden de exclusión: nonce de inicio cuando falta conversación → ámbito
operador/aplicación/conversación → vista → operación → claves de compañía.
Todos los mutadores de flujo comparten ese orden; lock transaccional finito5s,
XACT_ABORT, rollback ante error y autorización real antes de escribir.

BEGIN nuevo sin ConversationId puede crear el primer turno usando el mecanismo
de historial existente dentro de la unidad coordinada, vinculando nonce e inicio
para no crear conversaciones repetidas por pérdida de respuesta. Probar retorno,
transacciones anidadas y poda del SP existente antes de integrarlo; no cambiar
retención ni agregar FK desde vistas/operaciones a ChatConversations.

## Invariantes

1. Cero GeneralCompanies antes de ACCEPT; cero vínculos de acceso siempre.
2. Cada CodeKey y NameKey identifica a lo sumo una compañía activa o inactiva.
3. Una operación COMMITTED identifica exactamente una compañía y resultado.
4. Datos/revisión de una aceptación no pueden sustituirse por payload del cliente.
5. Vistas antiguas no pueden iniciar, editar o aceptar una operación pendiente.
6. Poda de historial no elimina resultado COMMITTED ni habilita una escritura.
7. La migración no corrige datos existentes: cualquier colisión nueva bloquea.
