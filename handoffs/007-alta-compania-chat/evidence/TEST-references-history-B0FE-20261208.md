# Regresión Angular de referencias e historial

Registro: 2026-12-08T02:01-06:00, America/Mexico_City. Productor: Tester raíz, IAB2/pestaña1, mismo chat. API B0FE, Angular4200/R4 F1150714… sin modificación; conjunto006 acreditado previamente por lectura propia. Solo usuarios sintéticos de example.test. No nueva compañía en esta sesión.

## Ejecuciones propias

USER/APPLICATION: selección e inserción sin HTTP, cursor/foco y conservación simultánea de ambas descritas en TEST-queries-B0FE-20261208.md. USER conserva texto original del mensaje y usa solo correo sintético en la caja/inserción. COMPANY ya probado desde compañía nueva sin asignaciones en TEST-live-ui-20261208/TEST-code-query-and-reset.md.

SCREEN: `Dame las pantallas de la aplicación SPEC006CHAT68QA_APP_A` nueva, HTTP200/APPLICATION_SCREEN/AgentCalls0, aplicación y una pantalla sintética seleccionables. Seleccionar pantalla y, con `X Y`/cursor1, insertar dio `XSPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A Y`, cursor45/focoeditor. Traza3 antes/después, sin envío. Intento previo abreviado `lista las pantallas de SPEC006CHAT68QA_APP_A` devolvió clarify/AgentCalls1: se conserva como limitación lingüística observada, no como éxito de esa literal; la prueba de entidad usa la forma explícita del contrato.

ROLE: `Dame los roles de la aplicación SPEC006CHAT68QA_APP_A` nueva,200/APPLICATION_ROLE/0, aplicación+rol. Selección muestra `SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A`; insertar sobre `X Y`/cursor1 dio `XSPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A Y`, cursor44/focoeditor/traza3 sin envío.

DEVICE: `Dame los dispositivos del usuario qa.chat68.01@example.test` nueva,200/USER_DEVICE/0, usuario+dispositivo sintético. Selección en Dispositivos, insertar sobre `X Y`/cursor1 dio `XRegistro de dispositivo (TEST) · Registro activo · Versión registrada SPEC006QA Y`, cursor80/focoeditor/traza3. No se habilita alta de dispositivos.

Los filtros solicitados de estas tres formas no son reconocidos por la proyección acotada R4: null/origen NO_DISPONIBLE; filtros efectivos NO_DISPONIBLE en DTO. No se infieren del texto ni se amplía el instrumento solo para fabricar un dato. Las referencias completas observadas coinciden con el fixture sintético acreditado.

## Historial, badges, homónimos y limpieza

Con DEVICE seleccionado, abrir la conversación de roles desde su encabezado devuelve historyOpen200, recupera referencias ROLE válidas y conserva DEVICE. Seleccionar el rol recuperado agrega ROLE sin borrar DEVICE. Ambas fichas usan exactamente `badge bg-secondary` (PreClinic). Computed ROLE: fondo rgb(0,211,199), texto blanco, Inter,10.5px/700, padding4px7.2px, radio4.8px; sin CSS nuevo.

En esa conversación se envió `Dame los roles de la aplicación SPEC006CHAT68QA_APP_B`:200/APPLICATION_ROLE/AgentCalls0. Mismo nombre de rol, IDs estructurados distintos A/B. Seleccionar B reemplaza solo ROLE (A0/B1), DEVICE sigue1. Activación Enter en badge inserta `SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_B` y devuelve focoeditor, sin enviar.

Reload: badges0, historial conservado; abrir la conversación recupera ambos mensajes/referencias A/B, historyOpen200, badges siguen0, botones Aceptar0. Seleccionar explícitamente B produce badge1. Navegación directa a la ruta normal observada `/administracion-accesos` produce badges0; retorno a `/spec007-integration` conserva historial y badges0. El enlace lateral en viewport estrecho no completó navegación (timeout esperando URL); no se usa ese intento como evidencia de salida. La salida verificada usa navegación directa documentada, en el mismo IAB. No se reejecutó un alta al recuperar historial (caso de alta histórica ya acreditado por LIVE003/AC19).

AC22: PASS en superficies afectadas, junto con historial de alta propio ya acreditado. AC21 mantiene fallos focales QUERY003/004 hasta retest; el límite del par global de usuarios sigue declarado por separado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
|Retest alias|Tester raíz|Nueva candidata pendiente|Comparar en IAB exactas/canónicas|
|Límite global usuarios|Coordinator|Dataset compartido contiene reales|Conservar pendiente, no sustituir por listados acotados|
|AC14/06|Tester|Independientes de estas referencias|Continuar expiración natural y acceso negativo|
