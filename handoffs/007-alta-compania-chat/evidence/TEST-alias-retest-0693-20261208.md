# Retest propio de consultas — candidata0693

2026-12-08T02:13-06:00, America/Mexico_City. Tester raíz, mismo IAB2/pestaña1, Angular4200/R4 F1150714…, API paquete0693DBFBB7AA22B292397E17AB831F2D6A1C72B78FD6DFDF8F5742881A1D4DEF. Developer acreditó Enviar una vez/SHA constante/Swagger+Estado, manifest F961ADD…; no digest del contenedor inspeccionado. 47a897… corresponde a exportmanifestlistdelbuild. SQLF906 sin reaplicar, sourceUI/contexto/auth intactos por revisión Coordinator.

## Pares nuevos bajo la misma candidata

Cada envío siguiente comenzó tras reload sin respuesta ni contexto heredado. Se compararon arrays completos ordenados de referencias y texto real del mensaje, no solo tamaños. Datos observados en la misma respuesta mediante R4.

| Literal / canónica | HTTP / intención / AgentCalls de ambas | Referencias seleccionables | Comparación |
|---|---|---|---|
|busca las compañias / lista las compañías|200 / COMPANY /0|5|Refs/texto iguales, QUERY003 RETEST PASS|
|busca los roles de HINEBA / lista los roles de HINEBA|200 / SCREEN_ROLE /0|2|Refs/texto iguales, QUERY004 RETEST PASS de paridad|
|busca las pantallas / lista las pantallas|200 / APPLICATION_SCREEN /0|27|Refs/texto iguales; la literal antes requería AgentCalls1|
|dime las pantallas de TURNNO / lista las pantallas de TURNNO|200 / APPLICATION_SCREEN /0|2|Refs/texto iguales, filtro solicitadoTURNNO, QUERY001 sigue corregido|

Precisión semántica de roles: la canónica vigente es SCREEN_ROLE/SubjectQuery=HINEBA, ApplicationQuery=null (fuente/tests revisados). La respuesta real contiene SCREEN `SPEC006CHAT68QA Screen HINEBA` y ROLE sintético. No se afirma que sea un listado APPLICATION_ROLE de la aplicación HINEBA. El applicationCodeHINEBA que R4 proyecta es una heurística de filtro solicitado de esa literal, no el filtro efectivo; efectivos NO_DISPONIBLE en DTO. La corrección preservó la canónica aprobada sin cambiar dirección ni permisos. No convertir el dato heurístico en prueba de filtrado de aplicación.

`busca la compañía SPEC006CHAT68QA_COMPANY` nueva devolvió200/COMPANY/0 y exactamente una referencia COMPANY correcta. No se volvió un catálogo global por añadir el verbo. No se creó compañía.

## Usuarios: método sintético explícito

`busca los ususarios` en conversación vacía devuelve200/clarify/0, sin referencias y pide aplicación. Los controles nuevos `Dame…`/`Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A` devolvieron200/APPLICATION_USER/0 y referencias/texto iguales: aplicación+USER01+USER04.

El literal global canónico `lista los usuarios` era propuesta del registro, no una orden del PO. No se ejecutó en DEV compartido con usuarios reales. HMS073 adopta comparación contextual con datos preparados, conservando esa ausencia y sin declarar que clarify sea un listado:

1. Conversación nueva A: preámbulo `Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A` → literal exacta `busca los ususarios`.
2. Conversación nueva B independiente: MISMO preámbulo → canónica de seguimiento vigente `usuarios`.
3. Ambas200/APPLICATION_USER/AgentCalls0, exactamente USER01 y USER04 por sus referencias estructuradas. Arrays USER completos iguales. Texto de encabezado difiere de forma prevista: literal `Usuarios disponibles`, canónica `Usuarios por aplicación` con encabezado APP_A y su referencia adicional. No se afirma igualdad de todo el texto ni de referencias APPLICATION. Solo conjunto USER/filtro de contexto correcto, sin incorporar reales. R4 publica el origen prior_synthetic_request en literal; en canónica no publica filtro solicitado. Efectivos NO_DISPONIBLE en ambas; oracle sintético acreditado y conjunto completo comparado.

## Dictamen

AC21 PASS de consultas/selección/inserción/contexto de seis entidades, combinando estas regresiones focales sobre dos líneas runtime con las comprobaciones propias completas de referencias B0FE (componentes/UI/contexto permanecen idénticos). AC22 PASS ya emitido conserva SHA/superficie. No se atribuye ejecución global de usuarios ni semántica APPLICATION_ROLE a SCREEN_ROLE. Google y acceso negativo WEB no se validan por estas consultas.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
|ConsolidarAC21/22 yretst|Coordinator / Tester|Comparaciones completadas con método explícito|Registrar cobertura/versiones/límites sin pruebas globales inventadas|
|Expiraciónnatural|Tester raíz|Nuevo helper esperando JWT real|READYfresco/gate401/cleanup|
|NegativoWEB|Tester / Developer|Nativeinventorysiguepausado tras autorización|Reanudar medioWindows en nuevo turno, no solicitar credenciales ni atribuirlo aGoogle|
