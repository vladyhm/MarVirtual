# Plan — SPEC 010 Alta guiada de Pantallas

**Estado:** Aprobado por el PO el 2026-12-10; preparación en curso, `NOT READY_FOR_DEV` hasta cerrar los gates técnicos.
**Nivel:** L3.
**Fecha:** 2026-12-10 · America/Mexico_City
**SPEC:** [spec.md](spec.md)
**Auditoría de proceso:** [audit-spec008-spec009.md](audit-spec008-spec009.md)
**Clarify:** [clarify.md](clarify.md)

## Resumen

Preparar el alta conversacional de una fila security.Screens asociada a una Aplicación existente. La UI reutiliza patrones de SPEC008/009 y la API compartida Mantarraya conserva autorización y persistencia en servidor. La primera prueba funcional, una vez implementada y publicada en DEV por el flujo aprobado, será el recorrido real completo con verificación de una única fila y ninguna asignación de acceso.

## Nivel y gobierno

L3 porque modifica un catálogo de seguridad y depende de autorización de servidor y relación Aplicación/Pantalla. SPEC, Plan, Tasks y plan de pruebas están aprobados; antes de READY_FOR_DEV se cerrarán los gates técnicos de contrato/alcance. No modificar SPEC008/009 ni tomar sus resultados parciales como pase de SPEC010.

## Investigación y hallazgos

Ver research.md. Inspección local de solo lectura del API oficial y DDL:

- D:\Proyectos\API_dev\DataBase\security.Screens.Table.sql confirma estructura, FK y defaults declarados.
- UQ_Screens_App_Code declara unicidad de (ApplicationId, Code); IX_Screens_App_Route no es único.
- security.Auth_GetUserScreens y GET /api/auth/my-screens son de lectura; no crean catálogo.
- MARVIRTUAL.Chat_ListEntities acepta APPLICATION, llama a Chat_AssertFaroAdmin y selecciona todas las Aplicaciones activas. El controlador lo invoca desde POST /api/RAG-MarVirtual/chat y persiste el turno. No es selector dedicado, no filtra alcance por Aplicación y no debe recibir respuestas de captura.
- En la fuente consultada no se encontró operación API/SP de escritura de security.Screens. El alta de Aplicaciones no es endpoint de Pantallas.

## Enfoque técnico propuesto

La auditoría de SPEC008/009 está resumida en `audit-spec008-spec009.md`. Sus controles operativos se incorporan como prevención de retrabajo, sin reabrir ni alterar los SPEC cerrados ni elevar resultados parciales.

1. **UI Angular local:** extender MarVirtualWeb/src/app/features/access-admin/ reutilizando captura temporal, enrutamiento de mensajes, timeline, círculos, resumen y restauración de chat de patrones compatibles 008/009. No crear vista Angular para la ruta capturada.
2. **API compartida:** diseñar operación versionada para selector y otra para alta/estado conforme a contracts/screen-registration-v1.md y contracts/application-selector-v1.md. La alta usa sesión Faro vigente y validaciones server-side de permiso/alcance. Ruta/transporte exactos quedan propuestos hasta revisión de Development; no confundir my-screens read-only ni consultas /chat con escritura.
3. **SQL DEV:** reutilizar modelo y constraints actuales. Operación parametrizada/transaccional del lado API/SP inserta solo security.Screens; validar permiso y alcance. No escribir RoleScreens. No asumir columna o política sin verificar. Todo trabajo SQL requiere preflight autenticado según WORKFLOW. El preflight T008 confirmó `MarVirtualDb_Dev`/`marvirtual_dev`; bajo autorización PO por hash, T006 aplicó la tabla y siete SP aditivos. Aún no se consultaron filas de negocio ni se crearon fixtures o altas.
4. **Idempotencia:** cada confirmación lleva identidad estable de operación; estado resuelve la misma confirmación tras respuesta perdida. Bloqueo de botón es complementario, no control único.
5. **Publicación y QA:** la instrucción permanente del PO autoriza publicar el API en el ambiente DEV una vez concluido el desarrollo aprobado. Development prepara el candidato, build/pruebas y regresión aplicable, lo publica por el runbook aprobado y ejecuta smoke del mismo candidato. Tester L3 verifica candidato/reset/referencias y ejecuta primero AC-010-01 independientemente. Producción sigue excluida.

## Conexiones DEV y autorizaciones ya vigentes

No se solicitará al PO que repita accesos rutinarios ya documentados y probados:

- **Angular y API:** `http://localhost:4200/administracion-accesos`; proxy `/api` → `127.0.0.1:15009` → túnel existente a Mantarraya DEV en la Mac `127.0.0.1:15008`. Development y Tester usan `tools/faro-qa-runner/src/local-executor.mjs`, `runLocalQaCase`, preflight/login rutinario A-CHAT y lector de secretos en memoria, conforme a `handoffs/QA_LOGIN_DEV.md`. No se requiere Docker ni una sesión del PO para QA rutinaria.
- **SQL DEV:** cuando una tarea aprobada lo requiera, usar el flujo autenticado de `handoffs/WORKFLOW.md`: `127.0.0.1,11433`, `MarVirtualDb_Dev`, principal `marvirtual_dev`, vía túnel al SQL de la Mac `127.0.0.1:1433`; secreto efímero desde SECRET. Development ejecuta el preflight autenticado independiente en el entorno de trabajo. No usar `sa`, autenticación integrada ni conexión SQL desde Angular. La ruta conocida no sustituye un preflight del SPEC010.
- **Autorización:** el PO aprobó SPEC/Plan/Tasks para iniciar el alcance en DEV. Development/Tester usan las conexiones rutinarias establecidas sin pedir confirmación de hosts, puertos, login QA, credenciales rutinarias o Docker. La instrucción permanente del PO autoriza publicar en DEV el API que termine Development dentro del alcance aprobado. No se autoriza producción ni cambios de permisos/esquema fuera del SDD; el PO no prepara fixtures ni entrega recibos rutinarios.
- **Atribución de versión:** registrar SHA/build Web/API que exista en la entrega aprobada. Swagger 200 acredita disponibilidad, no contrato funcional ni imagen exacta. No inspeccionar Docker ni pedir digest al PO para QA rutinaria; si la evidencia aprobada no atribuye la ejecución a la candidata, informar “observado en DEV” sin declarar PASS de candidata.

## Seguridad y persistencia

- Identidad se deriva de sesión Faro vigente, incluida sesión originada en Google.
- Reutilizar la sesión administrativa Faro `FARO_ADMIN` en `ELFARO`, como en los flujos vigentes de Compañías/Aplicaciones, sin crear grants nuevos. La revisión estática del catálogo confirma que este rol puede consultar globalmente las Aplicaciones activas; ese es el alcance objetivo de selección Screen. El proveedor debe revalidar en cada llamada la sesión, el rol y que el `ApplicationId` destino exista y esté activo.
- No aceptar `ApplicationId` como prueba de permiso. IDs inexistentes o inactivos se rechazan sin fila ni filtración. No existe un filtro por usuario sobre la Aplicación destino en el patrón vigente; si el proveedor fuente contradice este hallazgo, detener solo la implementación de autorización y elevar el conflicto antes de cambiar alcance.
- Code: máximo 80 y único por ApplicationId; Route: máximo 200, sin nueva unicidad; Title: opcional, máximo 120; SortOrder: opcional.
- Omitir IsActive y CreatedAt al insertar para defaults vigentes (1 y UTC actual). Si DEV difiere del DDL versionado, detener parte SQL y documentar; no corregir fuera de alcance.
- Insertar y registrar resultado idempotente de forma atómica o equivalente demostrable. Resolver respuesta perdida por misma identidad sin segundo insert.

## Referencias visuales

Ver design-references.md, derivado de SPEC008 y cotejado contra componentes compartidos de SPEC009. Reutilizar timeline/círculos; alerta azul durante captura y verde solo tras confirmación del servidor. Antes de READY_FOR_DEV, adjuntar captura fuente PreClinic/Angular aprobada e identificar archivo/clase/token/variante por pieza. Si falta variante exacta, bloquear solo ese elemento y presentar alternativas existentes.

## Dependencias y puertas

Proveedor/consumidor (T007):

1. Sesión Faro autenticada → policy del proveedor Screen (T004): se reutiliza el gate `FARO_ADMIN` en `ELFARO`, y el catálogo destino comprende globalmente Aplicaciones activas. La policy del endpoint Screen se comprobará al integrarlo; A-CHAT/login previos solo prueban autenticación.
2. API selector dedicado → nombre, código e ID de las Aplicaciones dentro de alcance (T005). La API actual no ofrece esta operación; `my-screens` solo lee pantallas para el ApplicationId del JWT y `/chat` no se reutiliza.
3. API de Screen Registration + persistencia transaccional/idempotente → abrir estado, capturar, confirmar, consultar STATUS y cancelar (T006). El proveedor actual no tiene estas operaciones para `security.Screens`; solo Confirm escribe una fila y nunca `RoleScreens`.
4. Angular consume esas interfaces: ApplicationId seleccionado → captura/revisión → Confirm explícito → feedback únicamente al confirmar el servidor; STATUS resuelve respuesta perdida.

Las aristas proveedor → consumidor quedan ordenadas y no tienen ciclos. T004 se resolvió para diseño con la cuenta/rol confirmado por el PO y la revisión estática del catálogo global de Aplicaciones activas; falta demostrar la policy del endpoint Screen en la integración. T006 permanece abierto: la persistencia Application/Company no identifica un resultado Screen tras respuesta perdida. No ampliar contrato/esquema, migrar ni hacer escritura hasta una decisión PO específica y rollback revisable. Después del E2E AC-010-01 se habilitan los bordes AC-010-04..09.

Antes de READY_FOR_DEV se debe:

- T004: diseño resuelto con `FARO_ADMIN` en `ELFARO` y alcance global sobre Aplicaciones activas; el endpoint Screen revalidará sesión/rol y Application activa, y el runtime lo verificará.
- T005: contrato propuesto para selector dedicado, nombre/código/ID de Aplicaciones activas; endpoint inexistente, con implementación posterior a los gates.
- Cerrar T006: decidir si Screen comparte lifecycle/TTL/Cancel y aprobar o rechazar persistencia durable Screen para replay/STATUS/ResultScreenId. No existe soporte Screen demostrado; toda ampliación de contrato/esquema requiere aprobación específica y rollback revisable.
- Incorporar referencia visual exacta y matriz por criterio. Preflight, candidato, fixtures y smoke antes del handoff a QA.
- Antes de cualquier escritura SQL/SP que llegue a autorizarse, registrar preimagen exacta y rollback ejecutable/revisado. Separar hash bruto del cuerpo del SP, hash normalizado y SHA del snapshot contenedor; anotar codificación/BOM y finales de línea en ambos lados. Si falla SQLCMD, conservar etapa/exit/mensaje saneado y no confundirlo con un mismatch de contenido; sin una causa recuperable no hacer una cadena de reintentos diagnósticos.
- Cada fixture debe conservar sus IDs/correladores exactos antes de operar, baseline, comprobación post-run y cleanup correlacionado. HTTP/UI por sí solos no prueban cero filas ni cleanup.
- Separar fuente local, paquete, publicación, disponibilidad, integración Developer, smoke y QA Tester. Las pruebas independientes usan el mismo candidato entregado y estado reiniciable; suite offline/build no sustituye AC-010-01. Reutilizar resultados de SPEC008/009 solo como referencia de proceso, nunca como PASS de SPEC010.
- Para geometría, autoscroll, estilos computados y foco usar el navegador real del runner común; jsdom/DOM complementan pero no acreditan layout. Verificar expresamente acentos, scroll al último mensaje y estado inicial después de consulta con AC-010-10/12.

## Contexto técnico

**Cliente:** Angular en MarVirtualWeb/, área features/access-admin/.
**Servidor:** API compartida Mantarraya, fuente D:\Proyectos\API_dev, DEV en Mac mini vía túnel.
**Persistencia:** SQL Server DEV mediante API/procedimientos parametrizados; nunca desde Angular.
**Pruebas:** suites Angular/.NET, contratos, integración API/SQL DEV, navegador QA local con runLocalQaCase; L3 con Tester independiente.
**Límites:** DEV/local. Sin producción, nuevo login, roles/asignaciones de acceso, vistas ni pruebas de Google. La publicación de API a DEV está autorizada al terminar el desarrollo aprobado y se ejecuta con el runbook vigente.

## Criterios de preparación

- Aprobación PO registrada el 2026-12-10. Estado operativo actual: `APPROVED / PREPARATION_IN_PROGRESS / NOT READY_FOR_DEV`.
- Preflight SQL y formulario/login A-CHAT pasaron como preparación; T004 diseño/source estático PASS y validación runtime del endpoint Screen aún `NOT_RUN`. No hubo llamadas funcionales ni cambios API/SQL.
- T001/T009/T031 completos; T005 tiene contrato propuesto; T004 diseño resuelto, T006 sigue `BLOCKED / SCREEN_OPERATION_STORE_NOT_FOUND`; T008 parcial. La futura candidata T032 debe partir de staging fresco de Mac y superponer solo archivos SPEC010 revisados; el staging demostrativo local no es empaquetable por el delta Company conocido.
