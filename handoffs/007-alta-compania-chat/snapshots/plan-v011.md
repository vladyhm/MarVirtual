# Plan — SPEC 007 Alta de compañía desde Faro

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Nivel:** L3. **Estado HMS:** IN_DEVELOPMENT, alcance acotado a T005 aislada y B003 T011–T014. T002 render/foco y T003/T004 continúan como gates para aceptación visual y ejecución SQL/API; sin migración/despliegue.
**Rama Git real:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`. El script Spec-Kit informa `007-alta-compania-chat` como contexto de feature; no se creó esa rama.  
**Entrada:** [SPEC](spec.md), [Clarify](clarify.md), Q-001..004; alcance solo Compañías, cinco iconos verdes y Dispositivos conservado.

## Resumen

Integrar el alta conversacional en Angular y RAG-MarVirtual existente. El «+» prepara el comando sin enviar; solo Compañías tiene acción. Toda persona con acceso vigente al CHAT puede iniciar/confirmar. Un flujo tipado y determinista conserva datos válidos, presenta resumen versionado y permite Aceptar/Rechazar. El SP revalida autorización, datos, vigencia e idempotencia; crea compañía y resultado durable en una transacción. Código y nombre serán únicos independientemente, incluidos inactivos, sin asignar accesos.

## Contexto técnico

| Área | Diseño y fuente |
|---|---|
| Cliente | Angular/CLI 22.3.0, TypeScript 6.0.3, signals/HttpClient existentes en `MarVirtualWeb/`; componentes standalone por dominio |
| API | .NET 8, SDK local observado 11.0.100; código oficial `../API_dev/Mantarraya.Auth.Api`; mantener Controller → Repository → SP |
| Datos | SQL Server DEV `MarVirtualDb_Dev`, `security.GeneralCompanies`; nuevos objetos de flujo bajo MARVIRTUAL |
| Autorización | Misma política y SP del CHAT: `RagMarVirtualAccessPolicy` y `MARVIRTUAL.Chat_AssertFaroAdmin`; sin roles, grants o permiso funcional adicional |
| Dependencias | Sin frameworks/servicios externos nuevos. T040 añade una ruta de autenticación local al perfil DevQA sustituyendo ahí el paso Google; no cambia el login Google de Release ni las validaciones vigentes posteriores de usuario, sesión y permisos. Las pruebas de esta fase no acceden a la base DEV compartida. |
| Pruebas | Vitest, harness CDP/Edge existente como patrón, proyecto de pruebas .NET y SQL aislado; integración real Angular→Mac DEV con fixture propio |
| Objetivos operativos | Cero llamadas al pulsar «+», cero altas antes de aceptar, una fila por aceptación, cero accesos; límites actuales de chat 2.000 caracteres, sin nuevo SLA inventado |
| Escala | Un alta pendiente por persona/aplicación/conversación; operaciones distintas conservan resultados idempotentes; cinco iconos homologados y seis entidades de referencias conservadas |
| Destinos propuestos | Fuente API `../API_dev` y host DevQA local en loopback. Se autoriza solo lectura en DEV de identidad/estado/roles de A-CHAT para recorrer autenticación existente; sin DDL/DML, altas ni escrituras. No despliegue a Mac compartida. El SP de alta y QA integral se difieren hasta recibir entorno autorizado. Producción excluida. |

## Comprobación de Constitution, antes y después del diseño

| Puerta | Evaluación documental |
|---|---|
| Clasificación y autoridad | L3; Q-001..004 resueltas, responsable funcional PO. Documentación autorizada; implementación pendiente |
| Arquitectura | Reutiliza Angular y API compartida RAG-MarVirtual, no API paralela ni SQL en navegador/modelo |
| Negocio | Validación, estados, unicidad, confirmación e idempotencia en SP; API valida formato e identidad y traduce resultados |
| Fidelidad | Excepciones específicas PO: cinco iconos como Usuarios, «+» debajo dentro y dos microcopias Q-004. Dos confirmaciones originales PreClinic; resto sin cambio visual |
| Persistencia | Tabla general compartida: dos claves calculadas/índices nuevos declarados; dos tablas operativas de flujo. Sin limpieza automática ni bitácora administrativa |
| Preparación | Metadata e impacto agregados reales disponibles; faltan preparación visual, permisos mínimos completos, fixtures, candidato y smoke antes de sus consumidores |
| QA | L3 independiente; matriz tras Tasks, preflight propio de Tester separado de resultados. No elevar evidencia estática o DEV a PASS QA |
| Cierre | Aprobación PO-007-DEV-011 registrada para los destinos de desarrollo descritos; no commit, push, producción ni cierre implícitos |

No se identifica excepción a Constitution. Las puertas de ejecución pendientes se mantienen como tareas proveedoras; el paquete no está READY_FOR_DEV.

## Diseño técnico por recorrido

### 1. Disparador y UI

Reutilizar `.entity-icon.green` de Usuarios para COMPANY/APPLICATION/SCREEN/ROLE/USER: 32×32, radio6, fondo/borde/tinta de la [referencia](references/elementos-visuales.md). Glifo `ti ti-plus` debajo del icono, dentro; sin carcasa Primary independiente. Solo COMPANY emite inicio; los otros cuatro no tienen acción/foco de alta habilitado. Dispositivos, badges cian, conectores y consultas permanecen.

El disparador prepara exactamente `Dar de alta una compañía`. Con borrador distinto conserva texto y avisa; con comando idéntico no duplica. No inicializa una vista de registro ni llama a API hasta Enviar. La página coordina; el componente de relaciones solo emite eventos. Q-004 fija los dos textos exactos. El recuadro existente COMPANY se adapta semánticamente como única acción con `type=button`, `.entity-icon.green` y utilidades originales `flex-column p-0`; glifos con `lh-1` y plus `fs-12`. No se agrega carcasa independiente. Foco nativo del elemento semántico, sin inventar color; T002 captura la composición/estado y verifica encaje 18px+12px dentro del marco. Si falta referencia o no encaja, bloquear solo esa pieza antes del consumidor, sin agrandar el marco unilateralmente.

### 2. Conversación y contratos aditivos

Mantener `/api/RAG-MarVirtual/chat` y su request de consulta actual. Agregar metadatos opcionales `companyRegistration` versión1 y presentación tipada. Interceptar el comando y captura antes de clasificación genérica; no introducir herramientas de escritura al modelo. Los datos se capturan mediante etiquetas Código/Nombre (ambas juntas o el campo faltante). Entrada ambigua pide aclaración; no infiere datos de fichas o consultas habituales. El parser de API interpreta formato, no determina validez de negocio.

Las acciones de abrir vista, consultar estado, aceptar y rechazar usan rutas tipadas `/api/RAG-MarVirtual/company-registration/v1/*`, dentro del controlador parcial existente. Nunca interpretan un «sí» generado por IA como aceptación. Ver [contrato](contracts/company-registration-v1.md).

### 3. Persistencia y concurrencia

Propuesta de objetos, no implementados:

- `security.GeneralCompanies.FaroCodeKey` y `FaroNameKey`: calculadas PERSISTED con `LTRIM(RTRIM(Code/Name))`, U+0020, collation `SQL_Latin1_General_CP1_CI_AS`; índices únicos globales `UX_GeneralCompanies_FaroCodeKey` / `UX_GeneralCompanies_FaroNameKey`. Conservar UQ original de Code, columnas y filas actuales. No reescribir datos.
- `MARVIRTUAL.CompanyRegistrationViews`: vista vigente por persona/aplicación/conversación y nonce de apertura, para rechazo de vistas antiguas e idempotencia de OPEN_VIEW.
- `MARVIRTUAL.CompanyRegistrationOperations`: captura, revisión, caducidad y resultado durable; son controles operativos, no auditoría administrativa.
- `MARVIRTUAL.Chat_CompanyRegistration`: acciones allowlist OPEN_VIEW, BEGIN, UPDATE, GET, ACCEPT, REJECT; todas verifican acceso real al CHAT. Parámetros/estados en [data model](data-model.md) y contrato.

Los índices son la garantía final frente a cualquier escritor, no solo al doble clic UI. Validar determinismo/indexabilidad y opciones SET de consumidores antes de migrar, como se documenta en [research](research.md). Si un consumidor no es compatible, bloquear el cambio dependiente; no alterar otros productos para hacerlo pasar.

Cada acción usa transacción y bloqueo de ámbito persona/aplicación/conversación mediante `sys.sp_getapplock` con propietario Transaction y timeout finito5s, luego vista y operación en orden uniforme. Error de adquisición revierte y devuelve motivo seguro. ACCEPT revalida, bloquea revisión vigente y confirma compañía+COMMITTED juntos; índices resuelven carreras entre ámbitos. Conflictos Code/Name son funcionales; deadlock/timeout no son éxito y mantienen identidad de reintento.

OPEN_VIEW con nonce nuevo invalida pendientes de la misma conversación y establece nueva vista. Repetir el mismo nonce devuelve su resultado sin invalidar una vista posterior ni revivir una anterior. BEGIN/UPDATE tardíos deben comprobar vista vigente en servidor. Otra pestaña de la misma conversación invalida sus pendientes previos; otras conversaciones se mantienen separadas. La caducidad de propuestas es15min UTC desde BEGIN, sin renovación silenciosa; COMMITTED conserva resultado y no caduca para idempotencia. La caducidad no sustituye autorización actual.

No agregar FK hacia ChatConversations que impida su poda vigente de historial (tres conversaciones). Validar propiedad al modificar pendientes; una conversación podada impide nuevas escrituras. Resultado COMMITTED se conserva y se puede recuperar por la misma persona con autorización actual sin volver a crear ni depender de que el historial siga presente.

### 4. Migración y reversión

Los [agregados DEV](../../handoffs/007-alta-compania-chat/evidence/DEV-metadata-plan-20261207.md) dieron cero grupos duplicados de código/nombre almacenados y recortados; no garantizan datos limpios al ejecutar después. Antes de DDL repetir identidad, metadata, índices/FK, permisos mínimos, consumidores/SET y conteos bajo exclusión de escritura. Cualquier colisión o diferencia bloquea; no borrar/fusionar/corregir filas. Preparar scripts en `../API_dev/DataBase/RAG-MarVirtual/SPEC007/`, comprobar primero en base aislada representativa y aplicar solo a DEV si el paquete lo aprueba.

Orden: exclusión/preflight → claves/índices → tablas operativas → SP → verificación → API candidata compatible → Angular. Conservar21 FK entrantes existentes de la tabla y verificar impactos explícitos nuevos; no tocar asignaciones. La migración es idempotente por definición/versión: si existe un objeto incompatible, aborta sin sobrescribir.

Rollback normal: deshabilitar el flujo nuevo en la candidata y volver a imagen API anterior validada, preservando compañías, índices de integridad y resultados COMMITTED. No borrar tablas operativas ni resultados por rutina. Una retirada de DDL requiere decisión separada y orden inverso validado; no está implícita en aprobar el despliegue. No cambiar producción, conexiones privadas o Azure.

### 5. API compartida y candidata DEV

Antes del primer cambio API: Traer referencia activa a carpeta separada, comparar con `../API_dev`, validar mapeo Auth/Utilerias/AlphaInventory. No editar contenedor ni homologar por presunción. Build/pruebas relevantes HINEBA/Faro → paquete SHA → Preparar → revisión de paquete exacto → Enviar solo si está autorizado para esa candidata. Mantener el paquete congelado; no inferir permiso de SHA distinto. Verificación Swagger y recorrido Angular real; rollback si falla.

## Testabilidad y preflight

La [matriz](tests/test-plan.md) asigna AC-007-01..24 a bloques, capas, cuentas, datos/reset y evidencia. Developer prepara fixture propio con Code y Name únicos; negativos intentan duplicados, no siembran dos filas incompatibles. Separa rollback antes de commit de pérdida de respuesta después de commit. Dos conexiones independientes y barrera reproducible prueban concurrencia; limitar botones no demuestra idempotencia de servidor.

Ningún ejecutor007 existe hoy. Tasks preparan runner, fixture/verificador e inyección solo de pruebas. No publicar comandos futuros como ya disponibles. Antes de QA entregar candidato exacto, referencia visual real, roles por canal privado, reset y smoke; Tester acredita desde entorno aislado. Bloqueos de acceso no detienen casos independientes. Baseline006 por SHA y caso; su QA PARTIAL no se convierte en PASS por esta SPEC.

## Estructura del proyecto

Documentación: `spec.md`, `clarify.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/company-registration-v1.md`, `quickstart.md`, `tasks.md`, `tests/test-plan.md`, `references/`.

Cambios futuros previstos:

- Angular: `features/access-admin/components/entity-relationships/*`, `pages/access-admin-page.*`, `models/access-admin-chat.models.ts`, `services/access-admin-chat.service.ts`; componente de resumen `components/company-registration-summary/*`; recursos de estilo originales referenciados, sin sustitutos.
- API oficial: `Controllers/Rag/RagMarVirtualCompanyRegistration.cs` (parcial), llamada delimitada en `RagMarVirtualController.cs`, `Models/RagMarVirtual/CompanyRegistrationContracts.cs`, métodos en `Data/RagMarVirtualRepository.cs`.
- SQL: `DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` y `002_CompanyRegistrationRollback.md` (runbook sin borrado automático).
- Pruebas futuras: `MarVirtualWeb/scripts/spec007-company-registration.mjs`, `src/test-harness/spec007/`, `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs`, `tests/Invoke-Spec007Fixture.ps1` y fixture aislado versionado.

## Dependencias y preparación

Ver [Tasks](tasks.md) para bloques B-007-001..005, grafo sin ciclos y decisiones resueltas. B001 prepara referencias, metadata/permisos completos, contratos de prueba y fixture base. B002 entrega el motor SQL/API completo; B003 entrega el disparador US1 y puede avanzar independientemente del proveedor SQL. B004 integra US2..US4 y la candidata/smoke; B005 ejecuta QA/regresión independientes. Un bloqueo visual no impide el proveedor SQL aislado y viceversa. El paquete está aprobado. HMS READY_FOR_DEV se limita a T005 aislada y B003 T011–T014: T011/T012/T013 usan referencia estática T002 y dobles UI; T003 no bloquea ese código local. T005 usa LocalDB efímera sin MarVirtualDb_Dev. T003 bloquea autenticación/API/QA; T004 bloquea migración; captura/render/computed/foco T002 bloquean aceptación visual. No hay pase visual ni cierre de bloque hasta verificarlo.

## Complejidad y límites

Dos tablas operativas son necesarias para diferenciar vista vigente/idempotencia de apertura y aceptación durable; una fila pendiente sin vista comprobable permitiría BEGIN tardío. Los índices calculados son necesarios para unicidad canónica global sin reescribir códigos/nombres actuales. No se introduce infraestructura ni tecnología nueva. Coste/compatibilidad de índices y pruebas de historial son puertas explícitas, no supuestos silenciosos.



### Login invitado QA en perfil DevQA (PO-007-DEV-015)

En `API_dev`, el perfil/compilación DevQA sustituye únicamente la autenticación
Google por un login invitado con credenciales de la sección exacta
`# Usuario ADMIN portal FARO (QA)` de `.secrets/Credenciales.env`. En esta fase
se usa solo A-CHAT. No se crean cuentas. El parser lee esa sección y los campos
necesarios en memoria, no imprime ni copia valores a reportes, logs, código o
argumentos de proceso. La sección A-SIN-CHAT se reserva para la comprobación
negativa posterior.

Tras validar credenciales, la identidad se entrega al mismo pipeline vigente
de resolución de usuario, estado de sesión, emisión de sesión/claims y
autorización CHAT. No se falsifican claims, no se omiten policy/SP, no se crean
roles/permisos y no se amplía el acceso. El perfil de Release/producción
conserva Google sin modificación e incluye cero handlers/controles de invitado.
DevQA queda apagado por defecto y enlazado solo a loopback.

La instrucción vigente prohíbe crear cuentas y autoriza solo lectura de DEV para
resolver la identidad/estado/roles de A-CHAT. El recorrido de login puede usar
la ruta API existente en local DevQA si todo acceso de datos es de lectura; si
algún paso intenta DDL/DML, Developer lo detiene y reporta. No llamar al SP de
alta de compañías ni escribir datos. La comprobación de acceso CHAT puede
ejecutarse solo por el control vigente si se acredita que es de solo lectura.
La prueba del SP de registro y la QA integral de los 24 AC siguen pendientes.
T003/Google permanece independiente y no bloquea el trabajo DEV. Esta puerta
no agrega AC ni cambia el permiso de producto.



