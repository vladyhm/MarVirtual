# Pendiente antes de cierre — consultas reportadas por el PO

**Registro:** 2026-12-07T22:17-06:00, America/Mexico_City. **Origen:** solicitud de coordinación recibida desde el chat `6b073c1f-3948-83e9-b56b-40b8065940ec`. **Momento de atención:** después del desarrollo en curso, con candidata disponible y antes del cierre. No interrumpe las asignaciones activas.

Se integra a **T036 / AC-007-21** (regresión de consultas); no crea un caso AC nuevo ni sustituye los 24 existentes.

| Consulta exacta reportada | Formulación canónica de comparación propuesta | Estado |
|---|---|---|
| `busca las compañias` | `lista las compañías` | RETEST PASS0693:200/COMPANY/0, cinco referencias/texto iguales; fallo B0FE conservado |
| `busca las pantallas` | `lista las pantallas` | PASS0693:200/APPLICATION_SCREEN/0 de ambas, referencias/texto iguales; B0FE literal usabaAgentCalls1 |
| `busca los ususarios` | `usuarios`, después del mismo preámbulo APP_A en DOS conversaciones nuevas | PASS contextual sintético0693:200/APPLICATION_USER/0, mismo conjunto USER01/04. Encabezados diferentes; literal vacía pide aplicación. La propuesta inicial global `lista los usuarios` no se ejecutó ni era literal exigida del PO; método revisadoHMS073 sin usuarios reales |
| `busca los roles de HINEBA` | `lista los roles de HINEBA` y control explícito `lista los roles de la aplicación HINEBA` | **Decisión PO 2026-12-08:** interpretar HINEBA como código exacto de aplicación. Implementación/retest focal pendiente bajo T036. Si hay coincidencia exacta con una pantalla, aclarar sin consulta; código de aplicación aislado debe usar `APPLICATION_ROLE`. La paridad histórica SCREEN tras QUERY005 se conserva como historial, no como comportamiento final aprobado. |
| `dime las pantallas de TURNNO` | `lista las pantallas de TURNNO` | PASS0693:200/APPLICATION_SCREEN/0/TURNNO, referencias/texto iguales; fallo histórico preservado |

Ejecución propia y límites: [TEST-queries-B0FE-20261208.md](evidence/TEST-queries-B0FE-20261208.md), 2026-12-08 America/Mexico_City. Filtros efectivos NO_DISPONIBLE en contrato; no confundir con los solicitados observables.

Retest vigente y método de usuarios: [TEST-alias-retest-0693-20261208.md](evidence/TEST-alias-retest-0693-20261208.md). Para rolesHINEBA, la heurística applicationCode del instrumento no es el SubjectQuery real; se precisa expresamente. Se completan comparaciones autorizadas con datos sintéticos, sin afirmar listado global ni alterar el contrato vigente.

Retests posteriores: [TEST-query006-007-final-20261208.md](evidence/TEST-query006-007-final-20261208.md). Exactitud de pantalla, homónimos, selección e historial corregidos. La decisión PO D-005 ya resolvió la abreviatura; queda la implementación por Developer y el retest independiente focal por Tester como parte de T036.

Tester usará las formulaciones canónicas que reconozca el contrato/catálogo vigente; las propuestas anteriores son controles para preparar el par, no resultados ni supuestos de compatibilidad ya comprobada. Conservar literalmente las consultas reportadas, incluido `ususarios` y la falta de tilde en `compañias`.

## Ejecución cuando exista candidata

1. Developer entrega la candidata efectiva de Mantarraya (paquete/SHA, imagen/versión desplegada y código), Angular, entorno y observabilidad saneada disponible. Registrar diferencias entre versión esperada y observada.
2. Tester entra con A-CHAT mediante [el procedimiento SDD](../QA_LOGIN_DEV.md), en su navegador/contexto QA de localhost:4200, con entrada directa del formulario y el lector en memoria. Cada consulta exacta y cada canónica se ejecutan en conversaciones nuevas, sin contexto de altas ni contexto heredado. Todos los pares se comparan bajo la misma candidata.
3. Para usuarios, preparar únicamente el conjunto sintético autorizado; la consulta amplia debe ejercitarse en un entorno/dataset que no exponga cuentas reales. No sustituir esa restricción por filtrado posterior de un volcado real.
4. Por envío, registrar alias, candidata, estado HTTP **observado**, intención/filtro efectivos, si intervino Foundry y resultado funcional saneado. No registrar credenciales/tokens/correos completos ni inferir el status a partir de la UI. Si el medio no expone un dato necesario, registrar la ausencia y preparar la observabilidad antes de declarar PASS.
5. Developer distingue interpretación lingüística, catálogo/datos y disponibilidad de servicio; corrige dentro del alcance autorizado. No cambia login o permisos para resolver un fallo sin evidencia que los relacione.
6. Tester revalida cada par afectado desde Angular; Coordinator publica resultado por consulta y conserva referencia al defecto/evidencia. El error previo de TURNNO no se transforma en PASS por corregir el login.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Implementar D-005 | Developer | Decisión PO recibida; propuesta revisada D4F7; implementación aún no despachada | Resolver código exacto vía APPLICATION_ROLE; colisión App/Screen pide aclaración sin query; pruebas focales y reporte técnico |
| Retestar D-005/T036 | Tester | Espera candidata y evidencia Developer | En navegador/contexto QA propio de localhost:4200, conversaciones nuevas; comparar literal/canónica/explicitas y colisión exacta; registrar HTTP/intención/filtros/Foundry observados |
| Reevaluar salida | Coordinator | Resultado consolidado; T036 espera decisión | Actualizar HMS después de la respuesta, sin suponer aprobación |
