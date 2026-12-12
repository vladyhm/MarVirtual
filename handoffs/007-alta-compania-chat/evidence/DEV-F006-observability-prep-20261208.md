# Preparación F006 y observabilidad de consultas Angular

Fecha de referencia: `2026-12-08T00:47:54.9602910-06:00` (America/Mexico_City). Responsable: Developer `developer_spec007_fixture`. Inspección de fuentes y runners; sin SQL/API/Browser, sin cambios de producto, SDD, autorización o fixture. El diagnóstico de búsqueda de compañía por código pertenece a `developer_devqa_identity` y no se duplicó aquí.

## Datos sintéticos existentes

La fuente autorizada de F006 es `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql`. Su oráculo exacto está en `handoffs/006-portapapeles-visual-chat/evidence/COORD-T073-fix29-exact-fixture-oracle-20261205.md`, basado en la matriz Q023. Estos archivos describen el dataset; no prueban su estado presente en DEV.

El fixture reserva cuatro usuarios sintéticos: `SPEC006CHAT68QA_USER01`, `SPEC006CHAT68QA_USER02`, `SPEC006CHAT68QA_CARLOS` y `SPEC006CHAT68QA_VLADY`, con correos `qa.chat68.01@example.test`, `qa.chat68.02@example.test`, `qa.chat68.carlos@example.test` y `qa.chat68.vlady@example.test`. Todos sus GUID se fijan en el archivo bajo el espacio sintético `D5E00668...`; no se inventan usuarios ni se copia una cuenta real. Las aplicaciones `SPEC006CHAT68QA_APP_A` y `SPEC006CHAT68QA_APP_B`, compañía `SPEC006CHAT68QA_COMPANY`, rol `SPEC006CHAT68QA_ADMIN`, pantalla `SPEC006CHAT68QA_SCREEN` y dispositivo sintético del fixture completan las seis entidades.

Para una búsqueda amplia de usuarios, **el filtro sintético debe viajar en la pregunta que recibe el servidor**. No usar «lista todos los usuarios» para después filtrar en Angular, memoria, logs o capturas. El caso Q023-07 ofrece una colección de dos usuarios enteramente sintéticos mediante una aplicación reservada. Las dos formulaciones ya existentes en el runner T073 son:

1. `Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A`
2. `Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A`

Expected: intención `APPLICATION_USER`, colección exacta USER01 y USER04, cardinalidad 2, ambas referencias USER seleccionables y Foundry=0. En el oráculo, USER04 corresponde al alias `SPEC006CHAT68QA_VLADY`. El par Q023-11 añade rol y aplicación sintéticos como filtros simultáneos, con expected de un solo usuario (USER04). Una búsqueda textual del prefijo `SPEC006CHAT68QA` puede servir como setup sintético si el contrato la reconoce, pero no se declara aquí un expected ejecutado ni se usa para ampliar a toda la tabla.

Antes de ejecutar una consulta que podría devolver usuarios, acreditar por el verificador existente o por un lector agregado y acotado que esa app reservada tiene exactamente esos dos miembros y ningún miembro ajeno. Si falta o deriva el fixture, bloquear solo esos casos; no ejecutar Load/Reset ni crear cuentas/roles/asignaciones como reparación. El alcance actual es preservar F006, no resembrarlo.

`Invoke-Spec006DevFixture.ps1 -Action Verify` es el verificador histórico, pero su lector actual carga el archivo de secretos completo en memoria y no sigue la restricción selectiva nueva. No se ejecutó ni se modificó. Para reutilizar su SQL Verify debe mediar el lector selectivo aprobado y salida agregada, sin copiar valores ni ejecutar las ramas Load/Reset. Además, **Reset de SPEC006 reinicializa datos; no es la limpieza de SPEC007** y no debe usarse para obtener el basal 5/10.

## Qué observan las fuentes existentes

| Mecanismo | Evidencia que puede aportar | Límite para el QA actual |
|---|---|---|
| Angular de producto: `AccessAdminChatService.sendMessage` | Recibe el cuerpo `RagChatResponse`, incluida intención | Usa `http.post` sin `observe: response`; no entrega status ni headers al componente. El HTML no publica la intención/header en un atributo de diagnóstico. No modificar producto para esta preparación. |
| Header de producto `X-Faro-Agent-Calls` | Contador del request en el controlador real | Debe leerse de la respuesta real de ese mismo envío, no inferirse desde el texto renderizado o desde otra llamada API. |
| `MarVirtualWeb/src/test-harness/spec006/main.ts` y spec007 | Contadores de mocks, selecciones y presentación sintética | Son dobles; no acreditan HTTP/Foundry efectivos de DEV. |
| `Run-Spec005AngularBrowserTests.ps1` | Harness visual mediante Chrome/CDP externo | No cumple la instrucción actual de usar exclusivamente @Browser de este chat; no se ejecutó. |
| `Invoke-Spec006ClipboardSuite.ps1` | Harness sintético mediante Edge externo | Mismo límite; no observa el request real Angular→API de la candidata compartida. |
| `TESTER-Q023-T073-targeted-render-gaps-fix36-20261206.mjs` | Precedente de exact-set, intención, status y `X-Faro-Agent-Calls`, comparador canónico/HMAC entre dos formulaciones | Usa CDP e inyecta un wrapper de fetch; también contiene flujo de login inyectado. No se hereda su autorización para @Browser actual ni se trasladan credenciales o scripts a argumentos de herramientas. No se ejecutó ni se copió ese mecanismo. |

El comparador histórico forma una proyección canónica con intención, tipo de presentación, respuesta/grupos y referencias ordenadas. Verifica además que la pregunta enviada coincide con la prevista, que no viajan filtros ocultos, la colección completa y Foundry=0. Es un algoritmo reutilizable en un ejecutor de pruebas aprobado; no convierte el runner CDP antiguo en un mecanismo aprobado para este chat.

## Mecanismo dentro del alcance y bloqueo concreto

Para acreditar el par **en Angular real** se necesita observar las respuestas de los dos envíos realizados desde el @Browser integrado: status, `intent`, `X-Faro-Agent-Calls`, cardinalidad/proyección sintética y correlación a la pregunta exacta, sin Authorization/cookies/tokens, cuerpo del login ni filas reales. Un inspector de red expuesto por la API documentada del propio IAB sería la vía correspondiente. En este turno no se hicieron llamadas Browser y no se acreditó que el runtime exponga esa lectura selectiva; por eso no se inventa un método ni se registra PASS completo.

Acción concreta de Coordinator: comprobar en la documentación ya disponible de su @Browser si existe observación de red de solo lectura con selección de response/status/header/cuerpo de `/api/RAG-MarVirtual/chat`, sin exportar headers de petición o secretos. Si existe, Tester la usa bajo exclusividad para los dos envíos. Si no existe, la observabilidad HTTP del par Angular queda bloqueada por capacidad del ejecutor, no por credenciales/Google. Una prueba API separada puede aportar resultados técnicos, pero no debe atribuirse al request observado en Angular ni completar por sí sola esa capa.

Para acreditar F006 sin listar usuarios reales, falta una lectura agregada de sus IDs y membresías exactos a través del lector acotado ya autorizado, después del GO correspondiente. No se requiere que el PO comparta credenciales ni un nuevo navegador. Si el dataset existe intacto, no hace falta ninguna escritura; si falta, escalar el dato exacto ausente y mantener bloqueado el caso dependiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar capacidad Network del IAB | Coordinator / Tester en Tribu 07 | Sin comprobación Browser en esta preparación | Identificar API documentada selectiva; no usar CDP/otro navegador ni hooks arbitrarios |
| Acreditar F006 actual | Developer con lector acotado | Solo oráculo estático/histórico disponible aquí | Preparar/ejecutar tras GO lectura agregada exacta; no Load/Reset |
| Ejecutar par Angular | Tester | Depende de fixture y observabilidad | Enviar ambas frases con filtro APP_A, comparar colección completa/intent/status/header0 |
| Conservar casos independientes | Coordinator | Bloqueo limitado a la capa o dato ausente | Continuar demás casos sin elevar evidencia parcial a PASS |
