# Autorizaciones PO — SPEC 009

Registro append-only. Cambios posteriores no eliminan ni reescriben decisiones anteriores.

## PO-009-001 — ampliar y publicar la API aprobada en mantarraya-dev

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó: «Sí, autorizo la ampliación del SPEC 009 y la publicación en mantarraya-dev. Indícale a Tribu 09 que Development lo ejecute y continúe las pruebas sin pedirme comandos».
- **Alcance:** ampliar SPEC/Plan/Tasks para incluir la preparación y publicación a DEV de la API ya aprobada para SPEC009; cotejar el paquete exacto, pruebas/regresiones, staging, reversión, `Preparar`, `Enviar` del mismo paquete, health/Swagger y rutas acordadas. Preparar fixtures sintéticos y reset compatibles y continuar T001/T015/T019/T021/T028 según dependencias. El PO no ejecuta comandos rutinarios.
- **Destino:** únicamente el servicio existente `mantarraya-dev` en DEV, por `Mantarraya-Dev.ps1` y su túnel vigente.
- **Límites:** producción, cambios a `.env.dev`/Azure/infraestructura, cambios de permisos, commit y push siguen excluidos. No reconstruir ni sustituir el paquete después de su identificación; no desplegar si fallan pruebas, reversión o precondiciones. Cualquier migración SQL se mantiene dentro de los objetos/destino aprobados y el preflight SQL; un cambio adicional de alcance se detiene y se presenta al PO.
- **Secuencia:** Development realiza Traer/comparación en carpeta aparte, prueba el API, valida staging/layout, registra SHA de paquete, prepara rollback, ejecuta Preparar, despliega el mismo paquete una vez, verifica y revierte si falla. Coordinator registra evidencia/rutas y continúa trabajo dependiente; Tester mantiene dictamen L3 independiente cuando se liberen sus gates.
- **Seguimiento:** T031–T033 incorporadas a Tasks. Esta autorización no convierte Swagger/rutas en PASS funcional, no elimina los criterios de la matriz y no cierra la SPEC.

## PO-009-002 — autorización específica del paquete congelado T032

- **Registro:** 2026-12-09 · America/Mexico_City. Ante la solicitud de autorización vinculada al paquete y hash exactos, el PO respondió: «autorizado».
- **Alcance específico:** transferir/preparar en `mantarraya-dev` el paquete `SPEC009-application-guided-candidate-20261209.tar.gz`, SHA-256 `5A1ADC7D126F5227FD6F70281CC99E7986B3BB409BCF2BC`; únicamente si `Preparar` pasa, ejecutar `Enviar` una sola vez con ese mismo paquete. Verificar health/OpenAPI/rutas según T032 y aplicar rollback del runbook si falla la verificación posterior.
- **Límites:** no reconstruir ni sustituir el paquete; no publicar a otro destino ni producción; sin `.env.dev`, Azure/infra, cambios de permisos, commit o push. Esta autorización habilita solo el gate de transferencia y publicación de T032; no autoriza smoke, QA Tester ni pruebas de negocio.

### Corrección de alcance — PO-009-002 (2026-12-09 · America/Mexico_City)

La transcripción del SHA en el apartado PO-009-002 omitió caracteres. No se modifica el registro histórico: la respuesta «autorizado» del PO contestó a la solicitud inmediatamente anterior en este chat, que identificaba exactamente el artefacto `SPEC009-application-guided-candidate-20261209.tar.gz` con SHA-256 `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`. Este es el hash del tar congelado verificado con `Get-FileHash`; reemplaza la cadena mal transcrita únicamente para identificar el payload autorizado. Destino y límites permanecen los de PO-009-002.

## PO-009-003 — diagnóstico de helper y reintento T004 A-SIN-CHAT

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó el ajuste mínimo propuesto del wrapper y un reintento focal de los dos POST de T004.
- **Alcance:** Development puede capturar/persistir solo status, código y etapa saneados/allowlisted para evitar perder `error.result`, y repetir una sola vez `POST /api/RAG-MarVirtual/conversations/list` y `POST /api/RAG-MarVirtual/company-registration/v1/confirm` usando la vía oficial A-SIN-CHAT.
- **Límites:** sin leer/guardar bodies, secretos, ni cambiar permisos/policy; sin otros endpoints, fixture/mutación de negocio, smoke, QA Tester, despliegue, commit o push. Mantener estados por request; no afirmar PASS si el resultado vuelve a ser indeterminado.

## PO-009-004 — ajuste visual móvil T021

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó el ajuste puntual propuesto por Development.
- **Alcance:** en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss`, para el media query `max-width: 560px` durante el alta activa, quitar `position: sticky` del ancla `app-entity-relationships.registration-entity-anchor` para que la franja de entidades no cubra «Código / Pendiente» al desplazarse al chat; retestar el mismo viewport.
- **Límites:** sin rediseñar otra pieza ni modificar el comportamiento desktop; evidencia, regresión responsive y accesibilidad focal según T021. No habilita smoke ni QA independiente.

## PO-009-005 — continuación de T004 y ajuste temporal de permiso en DEV

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó «el nuevo reintento» de T004, identificó como cuenta negativa la referenciada en SECRET por `mfrios@gmail.com` y permitió otorgar o retirar permisos mediante la base DEV para terminar las pruebas.
- **Alcance:** Development puede usar el alias existente `A-MFRIOS` del lector de SECRET; ejecutar preflight SQL autenticado; comprobar por lectura el estado efectivo del gate CHAT; y completar un diagnóstico/corrección mínima del resultado indeterminado de sesión antes de un único nuevo reintento focal de los dos POST T004 ya establecidos (`conversations/list` y `company-registration/v1/confirm`).
- **Permisos:** solo si la cuenta no está en el estado negativo esperado, se permite modificar temporalmente el permiso mínimo de CHAT en `MarVirtualDb_Dev` para establecer el control negativo. Registrar el estado previo de forma saneada y restaurarlo exactamente después de la prueba; verificar el estado restaurado. Si no puede aislarse y revertirse el permiso exacto, detenerse antes de modificarlo y reportar el impedimento. No alterar otros usuarios, roles globales ni policy.
- **Límites:** no exponer credenciales, valores de SECRET, tokens ni cuerpos HTTP; no conceder acceso persistente, crear aplicaciones, ni hacer `/open`, captura, Guardar u otras mutaciones de negocio. Sin otro reintento adicional, otros endpoints, despliegue, smoke, QA Tester, commit o push. Registrar status/código/etapa saneados y la limpieza/restauración.

## PO-009-006 — corrección final del helper y retest T004

- **Registro:** 2026-12-10 · America/Mexico_City. El PO indicó «Adelante con el nuevo reintento» y «El objetivo es que termines tus pruebas», además de permitir ajustes de permiso en DEV si fueran necesarios.
- **Alcance:** tras el diagnóstico verificable de que el lector auxiliar exclusivo de A-CHAT se construía para A-MFRIOS antes del login y fallaba con `STATUS_ONLY_READER_PRECONDITION_FAILED`, Development puede omitir ese lector para alias negativos, validar localmente el cambio y hacer un último intento focal T004 con los mismos dos POST aprobados.
- **Permisos:** T004 ya observó `Chat_AssertFaroAdmin = DENY` para A-MFRIOS; no se requiere cambiar permisos y se mantiene el estado actual. Si la lectura del gate cambiara, detenerse y volver a coordinar antes de mutar.
- **Límites:** no imprimir credenciales ni leer bodies; solo `/conversations/list` y `/company-registration/v1/confirm`; no abrir conversación, escribir negocio, tocar permisos, cambiar policy, hacer otro retry si esta prueba es indeterminada, despliegue, smoke, QA Tester, commit o push. Registrar por endpoint status/código/etapa allowlisted y cleanup.
