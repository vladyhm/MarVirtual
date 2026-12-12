# Decisiones y autorizaciones — SPEC 006

## PO-006-Q021-001 — corrección de catálogos generales en DEV

- **Fecha/zona:** 2026-12-03 · America/Mexico_City.
- **Fuente:** instrucción expresa del PO «Corrige el catálogo determinista de Faro …» con criterios detallados y reiteración «Adelante con las correcciones no solicites autorizacion corrige todo lo necesario»; alcance activo en este mismo SPEC.
- **Alcance autorizado:** cambio al backend oficial `D:\Proyectos\API_dev`, migración aditiva de SP de lectura a `MarVirtualDb_Dev`, fixture sintética reiniciable, empaquetado/despliegue y pruebas de integración exclusivamente a `mantarraya-dev`/Angular localhost con cuenta QA existente. No pedir autorización caso a caso ni SHA separado para ese DEV.
- **Límites:** catálogo autorizado y guard de acceso existentes; no grants nuevos, tablas, datos reales, cambios a filtros/relaciones existentes, Angular/diseño/login, Azure/Foundry/agentes, otros productos, producción, secretos, infraestructura, commit/push o cierre de SPEC.
- **Aclaración:** `MarV02`/TPRefacciones está presente y activa, con cero `CompanyApplications`; corregir la consulta general, sin INSERT ni vínculo nuevo. Fixture añade sólo app activa huérfana sintética al manifiesto existente; Reset se limita a esa identidad.
- **Vigencia:** hasta completar/cancelar Q-021, dentro de SPEC006 y DEV especificado.

**Fecha/zona de entradas:** 2026-12-02 · America/Mexico_City. Registro append-only de desarrollo, no bitácora administrativa del producto.

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-001 | «trabaja en la SPECIFICACION y DEFINICION DEL SPEC06»; solicitud Portapapeles visual del chat | Elaborar paquete SDD y definir flujo/casos/diseño/destinos propuestos. | No aprobación de SPEC/Plan/Tasks ni permiso de implementar. |
| PO-006-LIMIT-001 | «no ejecutes nada hasta terminar el ANLYZE» | Completar definición/análisis documental sin ejecutar producto. | Sin código, tests/build, SQL ni despliegues. Terminar Analyze no activa permiso de ejecución. |
| PO-006-SCOPE-001 | «No, lo único que no se tiene que guardar es los botones azules seleccionados. Todo el demas funcionamiento del CHAT se queda como esta» | Sólo selecciones temporales; conservar historial/mensajes/borrador/contexto/funcionamiento actual. | Sustituye limpieza de mensajes y conversación nueva de solicitud inicial; no borrar historial ni persistir selecciones. |
| PO-006-VIS-001 | Capturas del Badge Flat/Small/Cyan y nodo Figma 1:40 | Identificar pieza y composición; originales preservados. | No aprobación de cambios globales ni variante Primary. |
| PO-006-VIS-002 | «usa lo que esta en la plantilla» | Tras diferencia localizada, usar Badge plano nativo Angular `badge bg-secondary`, con colores/tamaños/pesos/padding originales. | Excepción limitada al Badge de selección; resto conserva diseño aprobado. No autoriza implementación del paquete. |

No existe aprobación de ejecución, commit, push, despliegue ni cierre SPEC 006.

## Orden posterior — ciclo SDD-006-002

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-002 | «ejecuta en este orden CLARIFY,PLAN,TASK y ANALYZE» | Reejecutar esas cuatro etapas sobre SPEC 006, incluidos sus auxiliares oficiales de resolución/setup, actualización documental y análisis read-only de insumos. | La aprobación de ejecución se limita al SDD. No aprueba SPEC/Plan/Tasks para implementar ni habilita tests/build de producto, SQL, API, despliegue, commit, push o cierre. |

La frase de ausencia de aprobación del registro anterior conserva su fecha y
alcance de producto. Esta entrada añade la autorización documental expresa sin
convertirla en autorización de Development/QA.

## Aprobación del paquete e inicio de Development

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-001 | «Adelante con el desarrollo»; «cambio la IP del Tunnel @192.168.3.188. Continua con el inicio del desarrollo» | Aprueba SPEC/Plan/Tasks de SPEC 006 y las actividades declaradas en sus bloques. Se inicia B-006-001 (T001–T005), con destino local `MarVirtualWeb/`, referencia oficial `../API_dev/` y comprobaciones de integración sólo contra DEV según el SDD. | IP comunicada: `192.168.3.188`; puerto de túnel 15009 usado para preflight, conexión aún no disponible. No autoriza T026 `Enviar`, producción, SQL, cambios de `.env.dev`/Azure, commit, push ni ampliar destinos. Consumidores API/UI siguen sujetos a dependencias/preflight y a los gates de cada bloque. |

**Aclaración técnica registrada 2026-12-02:** `192.168.3.188` es el peer SSH
de la Mac para `Traer`; el forward local Angular sigue en `127.0.0.1:15009` →
Mac `127.0.0.1:15008`, según el runbook. `Traer` con `-MacIP 192.168.3.188`
completó y conservó el `HostKeyAlias` fijado existente. El intento TCP directo
desde el sandbox no tiene permiso de socket y no permite dictaminar la ruta de
la aplicación. No se cambió `proxy.mantarraya-dev.json`.

## Decisión visual posterior — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-VIS-003 | «el bloqueo visual por fuentes. Sigue las de la plantilla» | Para el componente de relaciones/cajas de SPEC 006, usar la familia base Inter definida por la plantilla Angular en títulos y textos que hoy declaran Wix Madefor Display e Instrument Sans. | Sólo cambia familia tipográfica donde esos valores están declarados; conservar tamaño, peso, color, línea, espaciado, dimensiones y el resto de componentes. No altera el Badge Q-003 ni resuelve/certifica descarga remota de fuentes. |

## Autorización explícita de despliegue DEV — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-002 | «si estas autorizado para desplegar en DEV lo necesario para la mejora» | Autoriza T026 `Enviar` para la candidata SPEC 006 ya compilada por `Preparar`: `handoffs/006-portapapeles-visual-chat/evidence/SPEC006-candidate-local.tar.gz`, SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`, al `mantarraya-dev` de Mac `192.168.3.188`. Requiere conservar imagen previa, verificar Swagger/versión y permitir rollback del runbook. | Sólo ese paquete/destino y la mejora SPEC 006. No autoriza SQL/migración, `.env.dev`, Azure, producción, commit/push, ni otro servicio/paquete/destino. |

## Ajuste de presentación para selección de usuario — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-UI-003 | «Al usuario GONZALOHINEBA@GMAIL.COM (Gonzalo) quítale (Gonzalo) deja solo el GONZALOHINEBA@GMAIL.COM»; aclaración «Cuendo lo subes a la caja» | Al seleccionar una referencia estructurada `USER` cuyo texto tiene formato correo seguido por nombre entre paréntesis, la ficha de la caja y su inserción usan sólo el correo. La respuesta original conserva su etiqueta; ID/tipo se conservan. | Sólo transformación temporal en la selección de caja. No modifica el registro/contrato/API, no altera otros tipos ni persiste el valor. |

## Autorización explícita para enviar la candidata T034 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-003 | Respuesta explícita “Sí, ejecutar Enviar” a la pregunta que identificó el destino `mantarraya-dev` en `192.168.3.188` y el tar SHA-256 `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. | Autoriza `Enviar` de esa candidata exacta usando el runbook aprobado; conservar imagen previa, verificar Swagger y revertir si falla. | Sólo el paquete y destino identificados. Sin SQL/migración, `.env.dev`, Azure, producción, commit/push ni otro servicio/destino. |

## Autorización de implementación local T035 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-003 | Respuesta «autorizado» a la solicitud de aprobación del delta T035 para implementar localmente Angular y API fuente. | Autoriza implementar Q-006..Q-008 / FR-026..028 en `MarVirtualWeb/` y `D:\Proyectos\API_dev`, con verificaciones técnicas locales/sintéticas. | No autoriza `Preparar`/`Enviar` de un paquete nuevo, consulta autenticada de datos reales, SQL/SP, cambios de permisos, producción, secretos, commit ni push. La autorización PO-006-DEV-003 sigue limitada al paquete T034 SHA `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. |

## Preparación de la candidata T035 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-004 | «Adelante con el despliegue», sobre T035 y destino DEV de SPEC006. | Autoriza la preparación de la candidata T035 para `mantarraya-dev` en `192.168.3.188`; `Preparar` PASS produjo imagen `mantarraya-dev:rel-2ab53d2def08f35d891bc1ba8670e2a3be709bfe297d78802ec65cfb44b2e990`, manifest digest `sha256:e7335cc3199482251133c3342477bebd85bfc455393e907647f1dc482cbb9c8d`. | `Enviar` sigue condicionado a la confirmación PO del SHA exacto del tar `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`. La preparación no cambió la API activa. Sin SQL/migraciones, `.env.dev`, Azure, producción, commit ni push. |

## Autorización exacta de envío T035 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-005 | Respuesta «adelante» a la solicitud que identificó el paquete T035 SHA-256 `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990` y destino `mantarraya-dev` en `192.168.3.188`. | Autoriza `Enviar` de ese paquete exacto con el runbook; conservar imagen previa, validar Swagger y rollback si falla. | Sólo el tar y destino identificados. Sin SQL/migraciones, `.env.dev`, Azure, producción, commit/push ni otro paquete/servicio/destino. |

## Autorización exacta de envío T037 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-006 | Respuesta explícita «Sí, preparar y enviar este paquete a DEV» a la solicitud que identificó `SPEC006-T037-20261202-2150.tar.gz`, SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, y destino `mantarraya-dev` en `192.168.3.188`. | Autoriza staging/compilación de candidata y `Enviar` de ese paquete exacto con el runbook, conservar imagen previa, validar Swagger y permitir rollback si falla. | Sólo el tar y destino identificados. Sin SQL/migraciones, `.env.dev`, Azure, producción, commit/push ni otro paquete/servicio/destino. |

## Aprobación de corrección local T038–T040 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-004 | Instrucciones directas: «el comando dame no trae resultados…», «HINEBA no tiene el rol FARO_ADMIN», «no funciona» para “dame los roles de” y «arregla esos nuevos detalles». | Aprueba el delta SDD L3 T038–T040 y su implementación/verificación local en la API unificada oficial `D:\Proyectos\API_dev`: listados genéricos para seis entidades, consulta exacta usuarios por rol+aplicación y roles de usuario por correo. | No autoriza `Preparar`/`Enviar` de paquete nuevo, SQL/SP, permisos, consulta de datos reales, producción, secretos, commit ni push. `Enviar` requiere nueva aprobación PO del SHA exacto. |

## Solicitud pendiente de autorización exacta de paquete r4 — 2026-12-02 · America/Mexico_City

El PO autorizó «despliega las correcciones en Dev» de manera general. La instrucción adjunta exige aprobación antes de enviar un nuevo paquete por SHA. El paquete saneado listo para ese gate es `SPEC006-T038-T040-20261202-r4.tar.gz`, SHA-256 `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864`, destino `mantarraya-dev` (`192.168.3.188`). No se ha ejecutado Preparar ni Enviar; la aprobación anterior T037 no cubre r4. No incluye SQL/SP, `.env.dev`, Azure, producción, cambios de permisos, commit o push.

## Candidato vigente r5 — aprobación exacta pendiente — 2026-12-02 · America/Mexico_City

El paquete r4 fue supersedido sin Preparar/Enviar al incorporar T041. Candidata actual: `SPEC006-T038-T041-20261202-r5.tar.gz`, SHA-256 `1711DA954B2CED886C263735168E82C3792B39E055BE7314F7A83EB75A964AF4`, destino `mantarraya-dev` (`192.168.3.188`). La autorización general del PO «despliega las correcciones en Dev» se conserva; según la instrucción adjunta, `Preparar`/`Enviar` del nuevo SHA no se ha ejecutado y requiere confirmación exacta antes de enviar. Sin SQL/SP, `.env.dev`, Azure, producción, cambios de permisos, commit o push.

## Candidata vigente final r6 — aprobación exacta pendiente — 2026-12-02 · America/Mexico_City

La candidata r5 fue supersedida al añadir una protección para respuestas incompletas a la aclaración de “Todas” sin contexto; no se preparó ni envió. El paquete actual para el gate exacto es `SPEC006-T038-T041-20261202-r6.tar.gz`, SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`, destino `mantarraya-dev` (`192.168.3.188`). La autorización general «despliega las correcciones en Dev» continúa vigente, pero el adjunto exige confirmar este hash antes de enviar un nuevo paquete. No se ejecutó Preparar/Enviar; T037 sigue activo. Sin SQL/SP, `.env.dev`, Azure, producción, cambios de permisos, commit o push.

## Autorización exacta PO para r6 y despliegue realizado — 2026-12-03 · America/Mexico_City

El PO respondió «Adelante» inmediatamente después de identificar el SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`; se interpreta como aprobación del paquete exacto `SPEC006-T038-T041-20261202-r6.tar.gz` a `mantarraya-dev` (`192.168.3.188`). Development verificó el SHA antes de `Preparar` y `Enviar`. El runbook completó ambas operaciones; la respuesta de Enviar reportó Swagger validado para release `7c8c67ad5c74ea7a8bf05d6db40cbcf048ed203a10ff4881845e85f7f73d8b65`. No hubo rollback. No autoriza SQL/SP, producción, secretos, cambios de permisos, `.env.dev`, Azure, commit ni push.

## PO-006-DEV-005 — autorización exacta de despliegue T042

- **Fecha/zona:** 2026-12-03 · America/Mexico_City.
- **Decisión PO:** “Adelante”, en respuesta a la solicitud que identificó el paquete `SPEC006-T042-20261203-r1.tar.gz`, SHA-256 `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`.
- **Destino/alcance:** preparar y enviar únicamente ese artefacto a `mantarraya-dev` (`192.168.3.188`); verificar Swagger. Sin SQL, producción ni cambios fuera del paquete.
- **Resultado:** ejecutado; consultar `DEV_REPORT.md` DEV-006-037 y `evidence/DEV-T042-deploy-20261203.txt`.


## PO-006-SDD-006 — prevalencia Q-018 para la identidad QA — 2026-12-03 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-006 | Instrucción PO: «no, así úsala; no la trates como bloqueada hasta dejarla con permiso sólo de chat; en el futuro desarrollaremos más pantallas y la misma cuenta debe funcionar». | Usa la identidad ya existente en Secrets «Usuario ADMIN portal FARO (QA)» con sus roles actuales; no crea cuenta alternativa ni reduce permisos. Q-018 actualiza Q-017. | Sólo operaciones/test contra DEV para esta SPEC; no cambiar Google Login ni producción. Chat68 requiere datos sintéticos aislados. |

## PO-006-Q020-001 — reemplazo del cliente Foundry en Mantarraya DEV

- **Fecha/zona:** 2026-12-03 · America/Mexico_City.
- **Decisión PO:** petición actual: «Implementa y valida en Mantarraya DEV el cambio para que el chat de Faro, cuando no pueda resolver una consulta con su catálogo, llame al agente de Foundry `faro-control-accesos` v4 en lugar de llamar directamente a `faro-chat`».
- **Alcance aprobado:** adaptar el backend API compartido en `D:\Proyectos\API_dev`; primero el catálogo determinista, luego una única invocación Responses al agente/version explícitos con identidad de aplicación Entra ya autorizada; validar la salida, reintentar el mismo catálogo una vez o mostrar el mensaje válido/controlado; autorización/SP permanece en Mantarraya. Empaque, preparación, despliegue y validación funcional exclusivamente en `mantarraya-dev` quedan dentro de la instrucción. No solicitar confirmación rutinaria por SHA para este destino DEV.
- **Puerta:** antes de cambiar el flujo del backend, T052 debe demostrar una llamada sintética exitosa desde el contenedor DEV real con la identidad Entra app existente y versión 4 fijada.
- **Límites expresos:** no cambiar ni publicar recursos/despliegues/agentes/modelos Azure/Foundry; `faro-chat` queda dentro del agente; no clave del modelo, no secretos en código/evidencia, no Angular/diseño/login, SQL/SP, producción, otros productos, commit/push ni cierre SPEC. No segunda llamada al agente ni retorno directo al modelo.
- **Estado:** instrucción autoriza el alcance; ejecución de código condicionada a Analyze y al preflight T052. El preflight inicial está BLOCKED por acceso SSH/diagnóstico; no se evaden los controles existentes.

## PO-006-T052-IDENTIDAD — habilitación mínima tras resultado real

- **Fecha/zona:** 2026-12-03 · America/Mexico_City.
- **Fuente:** el PO pidió registrar `IDENTITY_UNAVAILABLE` y que el responsable Entra confirme primero una identidad app DEV dedicada reutilizable; si no existe, habilitar `mantarraya-dev-faro-agent`, su credencial por canal seguro DEV y solo permiso de invocación de `faro-control-accesos`.
- **Alcance:** preparación de identidad DEV dedicada y asignación mínima de invocación; verificar facultades administrativas efectivas antes de operar. No obtener ni trasladar credenciales por chat. Requisito detallado y responsables por facultad en `T052_SOLICITUD_IDENTIDAD.md`.
- **Puerta:** no cambiar flujo API hasta T052 PASS. No se autoriza ni ejecuta por este registro un cambio de modelos/agentes, selector de versión, SQL, SSH o producción. Toda aplicación runtime debe declarar si requiere recreación controlada exclusivamente de `mantarraya-dev` antes de realizarla.
- **Resultado de este pase:** solo documentación y corrección de extracción de la utilidad. No se administró Entra/Azure ni se cambió configuración/servicios.

## Ejecución concreta de PO-006-T052-IDENTIDAD — persistencia del runtime

2026-12-03 · America/Mexico_City. El PO aportó que AZURE_TENANT_ID, AZURE_CLIENT_ID y AZURE_CLIENT_SECRET están AUSENTE en mantarraya-dev. Se prepara dentro de la habilitación de identidad ya autorizada la utilidad Mac `tools/T052/Configure-Entra-Dev-Mac.sh`: captura local de la credencial existente de T052, archivo privado de entorno fuera del repositorio, override Compose automático restringido al servicio y recreación exclusiva mantarraya-dev con misma imagen, --no-build/--pull never/--no-deps. Se declara el efecto antes de ejecución; no se pide aprobación de producto repetida ni se ejecuta desde Codex. Guardas impiden sobrescribir configuraciones existentes. No modifica Azure/RBAC, modelos/agentes, SSH, SQL, otros servicios o producción. Preparación/revisión estática/sintaxis acreditadas; ejecución y configuración reales pendientes del PO en su Terminal autorizada. Evidencia y condiciones en `evidence/Q020-runtime-identity-absent-20261203.md`.
## PO-006-Q022-001 — gramática determinista para consultas relacionales

- **Fecha/zona:** 2026-12-03 · America/Mexico_City.
- **Fuente PO:** solicitud directa en chat: unificar el diccionario aprobado para consultas generales y relacionales; representar entidad, origen y filtros; respetar direcciones/precedencia/ambigüedad; validar con Tester y Foundry=0; sin cambios de permisos, datos o diseño.
- **Destino aprobado por alcance vigente:** API compartida oficial `D:\Proyectos\API_dev`, únicamente candidata `mantarraya-dev`; la instrucción previa vigente del PO indica que no se requiere aprobación rutinaria por paquete para publicar correcciones en DEV.
- **Límites:** no producción, cambios SQL/SP/esquema, DML directo/cambios a catálogos o fixture, permisos, UI/diseño/login, Azure/Foundry, infraestructura, secretos, commit/push ni otros productos. Se conserva la persistencia normal existente de mensajes/contexto del chat. Reutilizar los objetos/relaciones y filtros que ya autoriza el contrato. La implementación inicia sólo después de aprobación verificable del SPEC/Plan/Tasks Q022 y gates L3.
- **Estado:** alcance solicitado; SPEC/Plan/Tasks Q022 preparados para aprobación. La solicitud no acredita una prueba ni autoriza ampliar el allowlist.


## PO-006-Q023-001 — ampliar relaciones de Faro en DEV — 2026-12-03 · America/Mexico_City

- **Fuente PO:** instrucción directa: «toma esta siguiente asignación, solo DEV, respetando las puertas SDD y sin cambios en producción»; revisar operaciones actuales, incorporar relaciones de la matriz, explicar relaciones no soportadas, auditar reglas y repetir QA post-limpieza.
- **Alcance:** formalizar Q023 L3 en SPEC006; modificar la API compartida de Mantarraya y, cuando los contratos existentes no alcancen, `MARVIRTUAL.Chat_ExploreAccess` y sólo el fixture sintético manifiesto de `MarVirtualDb_Dev`; ejecutar/validar sólo en `mantarraya-dev` y SQL DEV conforme a preflight, plan, tareas y reversión manual.
- **Límites:** no producción, otras aplicaciones/productos, diseño/Angular/login, permisos/grants, filas reales, credenciales/secretos, infraestructura, Foundry/Azure, commit/push o cierre global de SPEC006. No usar `REFA.Companies`/`Users.CompanyId` para compañía de usuario; no publicar DeviceRegistration identifiers. Datos reales permanecen intactos.
- **Gates vigentes:** la instrucción autoriza el destino DEV y las operaciones descritas en el SDD; no omite el Analyze, preflight SQL, revisión de permisos mínimos ni la confirmación de DB/principal antes de aplicar una migración. No se ha ejecutado T067 ni se ha tocado SQL/API para Q023.

## PO-006-Q023-DEV-002 — envío de correcciones API a DEV sin aprobación rutinaria por paquete

- **Fecha/zona:** 2026-12-04 · America/Mexico_City.
- **Fuente PO:** instrucción directa «no debes pedir autorización para publicar, es un ambiente de desarrollo» dentro del trabajo de SPEC006; Q023 ya autoriza como destino de implementación/validación sólo `mantarraya-dev` y las operaciones definidas en su SDD.
- **Efecto:** autoriza a Development a ejecutar `Enviar` mediante el runbook aprobado para la candidata fix05 ya preparada, SHA-256 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`, sólo a `mantarraya-dev`. No se requiere otra aprobación PO por ese envío DEV.
- **Límites:** antes de `Enviar`, recalcular y comparar el mismo SHA; conservar la imagen previa; validar Swagger y versión activa; aplicar rollback del runbook si falla. No autoriza ni incluye producción, SQL/SP/migraciones, permisos, secretos, `.env.dev`, Azure/Foundry, infraestructura, commit ni push. QA independiente no se inicia hasta confirmar fix05 activo por runbook.

## PO-006-Q020-002 — edición acotada de instrucciones del agente v4

- **Fecha/zona:** 2026-12-04 · America/Mexico_City.
- **Fuente PO:** respuesta directa en el chat vigente a la decisión de alcance T056: «Autorizar ajustar instrucciones del agente v4».
- **Destino y cambio autorizado:** exclusivamente las instrucciones guardadas de la versión existente `faro-control-accesos` v4 en Foundry DEV. Orientarlas a conservar literalmente los identificadores y filtros explícitos de la pregunta actual durante una reformulación, o pedir aclaración cuando no se puedan preservar. Mantarraya continúa invocando v4 fijada con `x-agent-version-override: 4`; el guard, el máximo de una llamada y un reintento, y la autorización/consulta SQL en Mantarraya no cambian.
- **Puerta técnica:** Development debe verificar antes de editar que la operación actualiza instrucciones de v4 en sitio y no crea versión/recurso nuevo. Si requiere v5, crear/publicar agente, cambiar endpoint, modelo/deployment, herramientas, identidad/RBAC u otro recurso/configuración, detenerse y solicitar decisión específica al PO.
- **Límites:** no modificar `faro-chat`, modelo/deployment, tools, endpoint, API guard, SQL/SP, datos/fixtures, permisos, identidad, secretos, Angular/diseño/login, infraestructura, producción ni otros productos. No enviar filas, IDs internos, historial, credenciales o permisos al agente. Esta entrada autoriza editar la instrucción, no declara T056 PASS ni autoriza cierre.
- **Validación requerida:** smoke de API normal DEV del caso T056 con v4 fijada, una llamada, filtros conservados y reintento único aceptado con resultado esperado, más ramas seguras y regresiones deterministas; después QA Tester independiente en Angular. Mantener `T056=FAIL` hasta la evidencia completa.

## PO-006-Q020-003 — crear v5 del agente y fijar Mantarraya a v5 en DEV

- **Fecha/zona:** 2026-12-04 · America/Mexico_City.
- **Fuente PO:** respuesta directa del PO a la solicitud de ampliación técnica: «Sí, autorizar v5 solo en DEV».
- **Destino/alcance autorizado:** crear y publicar en Foundry DEV una nueva versión `v5` del agente existente `faro-control-accesos` con las instrucciones de T056 para conservar literalmente identificadores/filtros explícitos o pedir aclaración; cambiar únicamente el pin de versión de Mantarraya DEV de `x-agent-version-override: 4` a `5`. Mantener el mismo agente/recurso, endpoint, identidad app autorizada, `faro-chat` como modelo subyacente, contrato y API guard.
- **Efecto:** Development puede crear/publicar la versión v5 en Foundry DEV, actualizar el pin en el API compartido y desplegar/verificar esa corrección sólo en `mantarraya-dev`; Tester valida después independientemente desde Angular DEV.
- **Límites:** no modificar ni eliminar v4; no cambiar modelo/deployment `faro-chat`, agente/recurso, endpoint, tools, identidad/RBAC/permisos, SQL/SP, datos/fixtures, UI/diseño/login, infraestructura, producción, otros productos, credenciales/secretos, commit/push o cierre SPEC. No relajar el guard ni enviar filas/IDs internos/historial/secretos/permisos al agente. Esta autorización no declara T056 PASS.
- **Validación requerida:** demostrar versión fija 5 en la llamada, una invocación, identificador/filtros conservados, retry único aceptado con datos sintéticos esperados, autorización en Mantarraya, regresiones deterministas con Foundry=0 y rutas seguras/controladas; registrar paquete/SHA/imagen y rollback manual; obtener dictamen independiente Tester Angular. Mantener FAIL hasta QA funcional.
## PO-006-Q011-001 — proyección email-only en búsquedas USER

- **Fecha/zona:** 2026-12-05 · America/Mexico_City.
- **Fuente PO:** respuesta directa a Coordinator: «Autorizar email-only en búsquedas USER».
- **Alcance:** ampliar Q-011 para que las referencias USER seleccionables incluidas en resultados `APPLICATION_USER` de búsqueda/listado usen el correo validado en la ficha e inserción; preservar el contenido visible original de la respuesta, `EntityType`/ID estructurados, filtros y dirección.
- **Destino:** API compartida Mantarraya, candidata DEV únicamente; corrección, regresiones y retest Angular dentro de SPEC006/casos48–49.
- **Límites:** sin SQL/SP/datos/fixture, permisos, Angular/diseño/login, Foundry, infraestructura, producción, commit o push. Si falta correo válido, no sustituirlo por alias/nombre para una referencia seleccionable.
- **Validación:** localizar usuario sintético por alias; verificar correo-only, identidad opaca conservada, click no envía; resolver seguimiento explícito USER04+App A a Admin/App A y listar exactamente USER01/USER04 para App A. Mantener resultados Tester por candidata y no elevar QA global.

## PO-006-CHAT68-016-017-001 — roles User sintéticos para validación aislada

- **Fecha/zona:** 2026-12-06 · America/Mexico_City.
- **Fuente PO:** instrucción directa en el chat vigente: autoriza preparar en un entorno DEV aislado dos roles sintéticos llamados exactamente `User`, uno en `ELFARO` y otro en una aplicación distinta, con descripciones distintas documentadas antes de probar.
- **Alcance:** preparar únicamente el entorno de prueba aislado y las dos entidades sintéticas necesarias para casos Chat68 16/17; documentar aplicación, descripciones esperadas y preparación/reversión. Caso16 verifica desambiguación o aclaración de aplicación; caso17 exige que «en EL FARO» y «en ELFARO» devuelvan solo la descripción de `User` en ELFARO. Tester emite dictamen independiente por caso y SHA. Si falla con precondiciones confirmadas, Development diagnostica/corrige la causa confirmada y Tester valida la candidata corregida.
- **Límites:** no tocar producción, datos compartidos/fixture compartido, asignaciones de permisos, SQL/SP fuera de mecanismo aislado ya aprobado, ni sustituir `User` por `Admin`. Si el aislamiento no puede demostrarse antes de escribir datos, detenerse y elevar el requisito técnico concreto.
- **Evidencia:** el registro manual previo no es PASS ni defecto confirmado; la regresión local 1/1 no sustituye QA. Conservar todo resultado por candidata/SHA.

## PO-006-CHAT68-016-017-002 — instancia HTTP QA DEV aislada para casos16–17

- Fecha/zona: 2026-12-07 · America/Mexico_City.
- Fuente PO: instrucción directa del PO en el chat vigente: preparar una instancia HTTP de Mantarraya y Angular de prueba conectadas exclusivamente a esa instancia y a una base DEV aislada; limitar las escrituras de catálogo a los dos roles sintéticos User autorizados.
- Alcance: ampliar PO-006-CHAT68-016-017-001 para preparar una instancia temporal de prueba de la API Mantarraya existente, una aplicación Angular de QA y una base DEV aislada, conectadas exclusivamente entre sí. Crear únicamente dos roles sintéticos User, uno en ELFARO y otro en una segunda aplicación ya preexistente dentro de la base aislada; documentar antes del QA sus descripciones exactas distintas. Tester valida 16 y 17 por separado sobre la candidata identificada.
- Límites: no apuntar a MarVirtualDb_Dev, mantarraya-dev compartido ni producción; no copiar filas personales/reales; no crear aplicaciones ni otros datos; las únicas escrituras de catálogo autorizadas son las dos filas sintéticas de rol; no cambiar permisos/grants, credenciales, SQL/SP compartidos, Foundry/agentes/modelos, cliente de producto, producción, commit/push. No publicar la instancia ni crear un servicio persistente/paralelo de producto. Usar credenciales ya autorizadas por canal existente, sin imprimirlas ni almacenarlas en repo/evidencia.
- Puerta previa a escritura/QA: Development debe demostrar aislamiento de API↔base y Angular→API, describir conexión/identidad sin secretos, confirmar aplicación alternativa preexistente, fijar descripciones y expected, y documentar limpieza/reversión de base/runtime. Si requiere permiso nuevo, acceso a shared/prod, copiar datos reales, crear aplicaciones o servicios persistentes/costo no previsto, detenerse y reportar el componente y decisión faltantes.
- Resultado esperado: caso16 distingue los dos roles por aplicación/descripción o pide seleccionar aplicación; caso17, para ambas frases aprobadas, devuelve solo la descripción del rol de ELFARO. Foundry=0 y los filtros explícitos se conservan.

## PO-006-CHAT68-016-017-003 — usar DEV existente para casos 16–17

- **Fecha/zona:** 2026-12-07 · America/Mexico_City.
- **Fuente PO:** instrucción directa: usar la base DEV existente, sin levantar otra; verificar que Angular y Mantarraya apunten a DEV y qué roles `User` existen, con sus descripciones por aplicación.
- **Cambio de alcance:** para T075/T076 esta decisión sustituye la preparación de instancia y base aisladas de PO-006-CHAT68-016-017-002. Se conservan aquellas decisiones como historial, sin ejecutarlas. Development realiza primero una verificación de solo lectura del destino efectivo Angular→API→base DEV y del catálogo `User` por aplicación, mediante el canal de preflight autorizado y evidencia saneada. Fijar candidata/SHA y expected antes de QA.
- **Puerta de escritura:** si falta `User` en `ELFARO`, Development presenta el dato de prueba mínimo, su descripción exacta, aplicación, expected de ambos casos y reversión para aprobación expresa del PO **antes** de modificar DEV. Esta instrucción no aprueba insertar ni cambiar roles. No asignar el rol a usuarios. Si falta otro dato necesario para desambiguar el caso16, documentarlo y someterlo a la misma puerta antes de cualquier cambio.
- **QA:** solo con datos/expected confirmados, Tester ejecuta en `@Browser` los casos16 y17 por separado; caso17 usa «en EL FARO» y «en ELFARO». Registrar frontend/API, candidata/SHA, filtros, respuesta y dictamen por caso. El resultado manual previo y la regresión local no sustituyen QA.
- **Límites:** no levantar otra base/instancia, no tocar producción, permisos ni asignaciones de usuario; no modificar datos DEV hasta aprobación específica del dato propuesto; no exponer secretos ni datos personales en evidencia. La prueba se limita al DEV existente.

## PO-006-CHAT68-052-001 — aceptar manualmente cierre focal del caso52

- Fecha/zona: 2026-12-07 · America/Mexico_City.
- Fuente PO: «Listo podemos cerrar este caso», tras reportar que Faro devolvió el texto aprobado de Q023-24 para DEVICE→USER.
- Decisión: cerrar el defecto visible del caso52 por aceptación manual del PO. Conservar `PARTIAL` en el registro QA; no atribuir PASS de Tester ni inferir status HTTP/SQL/Foundry o correlación request↔SHA. La orden es focal y no cierra SPEC006.
- Evidencia: `evidence/COORD-Chat68-case52-PO-manual-acceptance-20261207.json`.

## PO-006-CHAT68-060-001 — excluir caso60 de la fase actual

- Fecha/zona: 2026-12-07 · America/Mexico_City.
- Fuente PO: instrucción directa: «retiro de esta fase el seguimiento “Dispositivos” sobre un registro seleccionado. Márcalo FUERA DE ALCANCE POR DECISIÓN DEL PO — no ejecutado, no bloqueante para el cierre de esta fase. No lo registres como PASS ni programes un retest».
- Decisión: Chat68 caso60 queda fuera del alcance de esta fase, no ejecutado, no PASS, sin retest y no bloqueante para esta fase. La decisión temporal no elimina el requisito general SC-024/T051 de futuras fases; reintroducirlo requiere nueva decisión de alcance PO.
- Límites: no tocar datos, fixtures, producto, permisos, Foundry, SQL o producción. SPEC006 sigue abierto; los otros gates obligatorios mantienen sus estados.
- Evidencia: `evidence/COORD-Chat68-case60-PO-out-of-scope-20261207.json`.
## PO-006-CHAT68-066-067-001 — aclaración segura de consultas ambiguas de acceso

- **Fecha/zona:** 2026-12-07 · America/Mexico_City.
- **Fuente PO:** instrucción directa en el chat vigente: casos66/67 deben pedir una aclaración concreta antes de consultar datos; el caso67 conserva el filtro HINEBA; mantener las consultas explícitas de membresía y no restaurar el diagnóstico retirado del caso68.
- **Alcance autorizado:** corrección del parser/resolver de Mantarraya API en SPEC006, con regresiones sintéticas locales. Caso66: la pregunta genérica «¿Qué accesos tiene <usuario>?» devuelve una aclaración concreta para elegir la clase de acceso, sin explorar repositorio. Caso67: la pregunta equivalente con filtro HINEBA pide la misma aclaración sin consultar datos y conserva HINEBA en el contexto/filtro pendiente; no puede ensancharse a todas las aplicaciones. La consulta explícita de membresía debe seguir resolviendo `APPLICATION_USER/LEFT_TO_RIGHT` con HINEBA. La pregunta de diagnóstico de visibilidad del caso68 continúa fuera de alcance y resuelta por `out_of_scope`.
- **Destino/límites:** fuente `D:\Proyectos\API_dev`; solo datos sintéticos/harness local para las regresiones. Sin consulta de cuentas reales, SQL/DML/Foundry, cambios de SP/fixture/permisos, producción, UI/diseño/login, infraestructura, commit/push ni despliegue por este delta. Cualquier smoke o promoción se hará solo con autorización DEV vigente y no se presume por esta nota.
- **Criterios de Development:** por cada frase66/67: resultado `clarify`, pregunta de aclaración específica, cero llamada al repositorio/SQL y cero Foundry; caso67 conserva `ApplicationQuery=HINEBA`. Consultar membership de forma explícita sobre HINEBA sigue funcionando en harness sintético con `APPLICATION_USER/LTR`, filtro HINEBA y Foundry=0. El caso68 equivalente sigue `out_of_scope`.
- **QA:** Coordinator decidirá el handoff independiente tras revisar `DEV_REPORT.md`, candidata y gates aplicables. Ningún resultado local se etiqueta como PASS de Tester.
## PO-006-CHAT68-user-lookup-001 — búsqueda directa, erratas y retry de usuarios

- **Fecha/zona:** 2026-12-07 · America/Mexico_City.
- **Fuente PO:** instrucción directa del PO en el chat vigente: corregir en DEV las búsquedas de usuario con frase directa y erratas, buscar por nombre visible o username, preservar filtros, desambiguar solo resultados múltiples, completar como máximo un retry y validar en Angular por Tester.
- **Alcance:** ampliar búsqueda de usuarios en SPEC006 y la API compartida de Mantarraya. Singular con término —incluidos los sinónimos aprobados «tráeme» y «traime»— se resuelve como búsqueda filtrada equivalente a «Busca al usuario»; si falta el término, «Tráeme los usuarios» conserva su comportamiento existente. Buscar sobre nombre visible O username dentro del catálogo autorizado a la sesión, con filtros explícitos, deduplicación por identidad estable, una coincidencia mostrada, varias personas desambiguadas con solo el dato necesario y cero coincidencias solo después de consulta exitosa. Un error técnico se reporta como error, nunca como no-match.
- **Erratas:** no agregar «ussuario»/«ususario» como alias fijos. Cuando el parser no reconoce la frase, verificar que Mantarraya invoque el `faro-control-accesos` v5 efectivo autorizado; la corrección del agente se limita a la palabra de consulta, preserva literalmente término/filtros, conserva contrato JSON y permite como máximo una validación/reconsulta del catálogo. No cambiar el pin ni Foundry por hipótesis.
- **Pruebas:** sintéticas y sin PII: directo «Busca al usuario», «Tráeme el usuario de» y «Traime el usuario»; erratas «ussuario» y «ususario»; término idéntico en cada variante; coincidencia solo por nombre visible, solo por username, una persona en ambos campos (conteo único), dos personas distintas, cero coincidencias, nombre completo, apellido solo y filtro explícito; control de listado global solo dentro del conjunto sintético. La ruta directa debe tener Foundry=0. La ruta con errata debe verificar agente v5, preservación literal y exactamente un retry de catálogo. La interfaz debe mostrar resultado real, aclaración necesaria o error, nunca «Consulta interpretada para validación en el catálogo» como respuesta final.
- **Destino y autorización:** fuente API `D:\Proyectos\API_dev`; destino Mantarraya DEV solamente. La instrucción autoriza pruebas, corrección y publicación en `mantarraya-dev` si pasan los gates ordinarios y el paquete se identifica/congela; QA Angular independiente por Tester contra la misma candidata. Solo fixtures sintéticos aprobados o harness sintético in-memory; no buscar/mostrar PII ni ejecutar consultas amplias con datos reales.
- **Límites:** sin cambios de contrato JSON, permisos/RBAC, SQL/SP o fixtures compartidos, producción, cliente visual, modelo de visión, `faro-chat`, modelo Foundry, agentes/pin/permisos/infraestructura fuera de verificar v5, ni flujo retirado de diagnóstico de visibilidad (Chat68-68). No ejecutar commit/push. Mantener rollback DEV. Si v5 no se confirma, si no hay un conjunto sintético que cubra un caso o si un fallo técnico impide distinguir no-match, detener solo esa rama y registrar el gate exacto; continuar las pruebas independientes.
- **Cierre:** Development entrega causa, diff, pruebas sintéticas, build, candidato/SHA, evidencia de ruta/HTTP/Foundry/retry y smoke DEV; luego Coordinator habilita Tester. Tester emite resultado independiente por escenario/SHA Angular. Ningún PASS de Development sustituye QA.

## PO-006-Q021-024-001 — completar cobertura común de sinónimos (2026-12-07)

- **Fuente PO:** instrucción directa para completar la cobertura ya acordada de Q-021/Q-022 en las seis entidades, con matriz automatizada y QA Angular independiente; incluye las tres frases TURNNO exactas y los límites de datos sintéticos.
- **Alcance autorizado:** reconciliar/implementar el analizador común para Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos en listados globales/filtrados, búsquedas directas y relaciones/direcciones admitidas. Léxico mínimo: busca, búscame/buscame, encuentra, localiza, tráeme/traime, dame, dime, pásame, muéstrame, enséñame, lístame, enumérame, quiero ver, interrogativos, lista de, catálogo de, disponibles y plural de entidad solo si pide listado. Casos por formulación y sentido según test-plan; mantener término/filtro/dirección/identificador, sin listado global por término directo. Incluye regresiones TURNNO y erratas `ussuario`/`ususario` según T078 (no aliases fijos, agente v5 y un retry máximo cuando corresponda).
- **Destino:** API Mantarraya `D:\Proyectos\API_dev`; pruebas con datos sintéticos aprobados/harness aislado; candidato DEV únicamente tras gates, paquete/SHA/manifest identificados y aprobación de envío conforme `WORKFLOW.md`; QA independiente Angular por Tester contra la misma candidata.
- **Límites:** sin PII, consultas globales reales, SQL/SP, permisos, datos/fixtures compartidos, producción, UI, cambios Foundry, flujos retirados, commit o push. No mezclar ni reutilizar dictámenes de otro SHA. Las combinaciones no aplicables deben justificarse semánticamente; las aplicables no ejecutadas quedan BLOCKED.
- **Cierre:** Development entrega matriz por caso, pruebas/build, SHA y smoke sintético; Coordinator verifica gates y congela el candidato; Tester registra fila por frase/entidad/sentido, HTTP, Foundry, filtros, esperado/observado y dictamen, además de totales por caja y bloqueos. Ninguna evidencia local o PASS previo sustituye a QA independiente.

## PO-006-CLOSE-001 — cierre del SPEC por excepción expresa (2026-12-07)

- **Fuente:** instrucción explícita del Product Owner en el chat vigente: «Hemos terminado con los pendientes que teníamos. Vamos a cerrar este SPEC».
- **Decisión:** autoriza marcar SPEC006 como `CLOSED` por excepción aunque la matriz suministrada mezcle resultados manuales, aceptación del PO, fuera de alcance y registros cuyos estados de QA anteriores son `PARTIAL`, `BLOCKED` o `FAIL`.
- **Límite:** esta autorización cierra el proceso SPEC006; no convierte evidencia manual en PASS independiente, no cambia los dictámenes por SHA, no establece `QA_PASSED=YES` ni `READY_TO_CLOSE=YES`, y no autoriza nuevos cambios, consultas, despliegues, permisos o trabajo en producción.
- **Tratamiento:** conservar como resultado reportado por el PO los casos que su tabla marca “Realizada/Finalizado”; preservar la clasificación y evidencia técnica/QA existente, así como los casos retirados o fuera de alcance. Las discrepancias entre el resumen del PO y el registro detallado quedan como riesgos residuales del cierre por excepción.

## PO-006-REOPEN-001 — reanudación para reconciliar y completar QA (2026-12-07)

- **Fuente:** instrucción explícita del PO en el chat vigente: «Concilia la evidencia y ejecuta lo que falta para el cierre»; fija una candidata única, asigna correcciones/QA, conserva los dictámenes y pide recomendación sin cerrar el SPEC.
- **Decisión:** reabrir la coordinación del SPEC006 que había quedado `CLOSED` por `PO-006-CLOSE-001`, exclusivamente para reconciliar evidencia y completar los criterios de QA pendientes. El alcance del SPEC ya aprobado permanece congelado; no incluye Alta de Compañía.
- **Destino/límites:** API Mantarraya DEV y Angular DEV autorizados por las aprobaciones previas de SPEC006. Sin producción, permisos, fixture/datos compartidos, SQL/SP o Foundry modificados, ni flujos retirados reabiertos. Candidato de cierre provisional fix65 debe verificarse por runtime/SHA y gates antes de QA.
- **Resultado esperado:** Coordinator recomienda `READY_TO_CLOSE` únicamente después de los gates; la orden final de cierre sigue correspondiendo al PO. No se presupone `QA_PASSED`.

## PO-006-CLOSE-002 — cierre por instrucción expresa del PO (2026-12-07)

- **Fuente:** instrucción explícita del Product Owner en el chat vigente: «YA cierra el SPEC».
- **Decisión:** cerrar administrativamente SPEC006 por excepción del PO conforme al flujo L3, después de la reapertura `PO-006-REOPEN-001`.
- **Estados preservados:** `QA_PASSED=NO` y `READY_TO_CLOSE=NO`. Esta orden no convierte ningún `PARTIAL`, `BLOCKED`, `FAIL`, aceptación manual, retiro auditado ni fuera de alcance en PASS funcional.
- **Riesgos residuales aceptados para este cierre:** T056 sigue PARTIAL; T066/Q022 no acredita exact-set suficiente; T078/T079 carecen de candidato/smoke live y QA independiente completa; T072/T073 solo tienen PASS histórico fix36 y falta el mapa fix36→fix62; el caso16 y la validación de handler de 66/67 permanecen incompletos. Fix62 permanece baseline DEV, no candidata QA común. Casos manuales PO, caso60 fuera de alcance y caso68 retirado por auditoría se conservan en sus categorías originales.
- **Límites:** no autoriza nueva implementación, consultas, despliegues, cambios de datos/permisos, producción ni reapertura de flujos. Cualquier trabajo posterior requiere nueva instrucción/reapertura expresa. Alta de Compañía continúa excluida.
