# Plan — SPEC 010 Alta guiada de Pantallas

**Estado:** Borrador; requiere aprobación de SPEC/Plan/Tasks antes de implementar.
**Nivel:** L3.
**Fecha:** 2026-12-10 · America/Mexico_City
**SPEC:** [spec.md](spec.md)

## Resumen

Preparar el alta conversacional de una fila security.Screens asociada a una Aplicación existente. La UI reutiliza patrones de SPEC008/009 y la API compartida Mantarraya conserva autorización y persistencia en servidor. La primera prueba funcional, una vez implementada y publicada en DEV por el flujo aprobado, será el recorrido real completo con verificación de una única fila y ninguna asignación de acceso.

## Nivel y gobierno

L3 porque modifica un catálogo de seguridad y depende de autorización de servidor y relación Aplicación/Pantalla. Antes de READY_FOR_DEV se aprobarán SPEC, Plan y Tasks y se cerrarán decisiones de contrato/alcance pendientes. No modificar SPEC008/009 ni tomar sus resultados parciales como pase de SPEC010.

## Investigación y hallazgos

Ver research.md. Inspección local de solo lectura del API oficial y DDL:

- D:\Proyectos\API_dev\DataBase\security.Screens.Table.sql confirma estructura, FK y defaults declarados.
- UQ_Screens_App_Code declara unicidad de (ApplicationId, Code); IX_Screens_App_Route no es único.
- security.Auth_GetUserScreens y GET /api/auth/my-screens son de lectura; no crean catálogo.
- MARVIRTUAL.Chat_ListEntities acepta APPLICATION, llama a Chat_AssertFaroAdmin y selecciona todas las Aplicaciones activas. El controlador lo invoca desde POST /api/RAG-MarVirtual/chat y persiste el turno. No es selector dedicado, no filtra alcance por Aplicación y no debe recibir respuestas de captura.
- En la fuente consultada no se encontró operación API/SP de escritura de security.Screens. El alta de Aplicaciones no es endpoint de Pantallas.

## Enfoque técnico propuesto

1. **UI Angular local:** extender MarVirtualWeb/src/app/features/access-admin/ reutilizando captura temporal, enrutamiento de mensajes, timeline, círculos, resumen y restauración de chat de patrones compatibles 008/009. No crear vista Angular para la ruta capturada.
2. **API compartida:** diseñar operación versionada para selector y otra para alta/estado conforme a contracts/screen-registration-v1.md y contracts/application-selector-v1.md. La alta usa sesión Faro vigente y validaciones server-side de permiso/alcance. Ruta/transporte exactos quedan propuestos hasta revisión de Development; no confundir my-screens read-only ni consultas /chat con escritura.
3. **SQL DEV:** reutilizar modelo y constraints actuales. Operación parametrizada/transaccional del lado API/SP inserta solo security.Screens; validar permiso y alcance. No escribir RoleScreens. No asumir columna o política sin verificar. Todo trabajo SQL futuro requiere preflight autenticado según WORKFLOW. En esta preparación no hubo conexión/consulta a DB.
4. **Idempotencia:** cada confirmación lleva identidad estable de operación; estado resuelve la misma confirmación tras respuesta perdida. Bloqueo de botón es complementario, no control único.
5. **Publicación y QA:** tras aprobación, Development prepara candidato, build/pruebas y regresión aplicable, publica el candidato exacto en Mantarraya DEV por runbook aprobado y ejecuta smoke del mismo candidato. Tester L3 verifica candidato/reset/referencias y ejecuta primero AC-010-01 independientemente. No se despliega en este encargo.

## Seguridad y persistencia

- Identidad se deriva de sesión Faro vigente, incluida sesión originada en Google.
- Autorización requiere permiso de alta y alcance sobre ApplicationId. Revalidar al guardar.
- No aceptar ApplicationId como prueba de permiso. Fuera de alcance: rechazo sin fila ni filtración.
- Code: máximo 80 y único por ApplicationId; Route: máximo 200, sin nueva unicidad; Title: opcional, máximo 120; SortOrder: opcional.
- Omitir IsActive y CreatedAt al insertar para defaults vigentes (1 y UTC actual). Si DEV difiere del DDL versionado, detener parte SQL y documentar; no corregir fuera de alcance.
- Insertar y registrar resultado idempotente de forma atómica o equivalente demostrable. Resolver respuesta perdida por misma identidad sin segundo insert.

## Referencias visuales

Ver design-references.md, derivado de SPEC008 y cotejado contra componentes compartidos de SPEC009. Reutilizar timeline/círculos; alerta azul durante captura y verde solo tras confirmación del servidor. Antes de READY_FOR_DEV, adjuntar captura fuente PreClinic/Angular aprobada e identificar archivo/clase/token/variante por pieza. Si falta variante exacta, bloquear solo ese elemento y presentar alternativas existentes.

## Dependencias y puertas

Proveedor/consumidor: permiso/alcance de Aplicación alimenta selector dedicado; selector produce ApplicationId autorizado; contrato de captura lo consume y escritura revalida; respuesta idempotente alimenta resumen y estado UI. Esta cadena termina en E2E AC-010-01 y después en bordes AC-010-04..09. No se detectan ciclos.

Antes de READY_FOR_DEV se debe:

- Identificar permiso de alta y regla vigente que delimita Aplicaciones administrables, sin cambiar permisos.
- Confirmar si existe selector no conversacional compatible y cómo devuelve nombre, código e ID autorizado sin enviar respuestas a búsqueda general.
- Definir persistencia/idempotencia usando convenciones API/SP actuales. Cambio SP/esquema requiere SDD e impacto; no se presupone migración.
- Incorporar referencia visual exacta y matriz por criterio. Preflight, candidato, fixtures y smoke antes del handoff a QA.

## Contexto técnico

**Cliente:** Angular en MarVirtualWeb/, área features/access-admin/.
**Servidor:** API compartida Mantarraya, fuente D:\Proyectos\API_dev, DEV en Mac mini vía túnel.
**Persistencia:** SQL Server DEV mediante API/procedimientos parametrizados; nunca desde Angular.
**Pruebas:** suites Angular/.NET, contratos, integración API/SQL DEV, navegador QA local con runLocalQaCase; L3 con Tester independiente.
**Límites:** DEV/local. Sin producción, nuevo login, roles/asignaciones, vistas, pruebas Google ni publicación en este encargo.

## Criterios de preparación

- Paquete actual: DRAFT / NOT APPROVED / NOT READY_FOR_DEV.
- No se ejecutaron pruebas ni preflight, no hubo cambios API/SQL ni despliegue.
- Aprobar SPEC/Plan/Tasks y resolver permiso/alcance/API antes de activar implementación.
