# Preflight Q-020 — Responses `faro-control-accesos` v4

## Resultado recibido de ejecución real en Mac — 2026-12-03T17:25:40.6164261-06:00

El PO aportó la salida de `mantarraya-dev`: `IDENTITY_UNAVAILABLE`, `credencial=null`, `http=null`, `accion=null`, `respuestaSha256=null`. No hubo llamada a Foundry. Se registra fielmente en `T052-Mac-20261203-172540.json`; se normalizó la representación del texto escapado y se quitaron los enlaces Markdown insertados al pegar las URLs. Fuente: ejecución del PO en Terminal; no se atribuye ejecución independiente a Codex.

La utilidad pudo arrancar al extraer sus binarios como el usuario del contenedor mediante `docker exec -i ... tar --no-same-owner --no-same-permissions -xzf - --strip-components=1`, en lugar de `docker cp`. Se incorporó esa corrección al runner, sin cambiar el diagnóstico .NET ni la API. Project endpoint confirmado: `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project`. Runner actualizado SHA-256 `94CC218657A6B1EA829147425C91D0492E9ED1745880C55B2E897DE86C535454`; versión previa preservada en `../snapshots/T052-identity-result-20261203/`. La prueba del PO corresponde al payload previo con su corrección de extracción; no se presenta como una ejecución del artefacto recién regenerado.

**Estado:** resultado T052 `IDENTITY_UNAVAILABLE`; promoción `BLOCKED`. No implica inexistencia de una app en Entra, ni 403/falta de rol: solo ausencia de credencial utilizable en runtime. Requisito siguiente: comprobar una identidad DEV dedicada existente o habilitar `mantarraya-dev-faro-agent`, su credencial por canal seguro y permiso individual de invocación. Instrucción PO registrada como autorización de esa preparación; petición exacta en `../T052_SOLICITUD_IDENTIDAD.md`. Sin ejecución administrativa Entra/ARM desde este chat; sin cambios de flujo API. T053–T056 permanecen pendientes.

## Entrega vigente de utilidad ejecutable — 2026-12-03

El PO autorizó ejecutar manualmente por `docker exec` en Mac y precisó endpoint directo Responses con `x-agent-version-override: 4`. Se preparó `../tools/T052/T052-preflight-mac.sh` (autocontenido, 1.202.986 bytes), SHA-256 `B8290A75994B87AF77DC488BEF95FB8C21CEA00FED3B73F0E43FBF3C6C0E3944`. Copiar a Descargas de Mac y ejecutar `/bin/sh "$HOME/Downloads/T052-preflight-mac.sh"`. Devuelve una línea JSON saneada. Procedimiento exacto y acciones según resultado en `../tools/T052/LEEME.md`.

Preparación Development: publicación .NET 8 exit 0 con Azure.Identity 1.14.2 ya usada por Mantarraya; warning NU1900 por feed de vulnerabilidades no accesible. Comprobación local sin credencial produjo `IDENTITY_UNAVAILABLE`, sin llamada Responses; no representa el contenedor. Bash `-n` exit 0 con acceso local autorizado (primer intento sandbox falló por recurso MSYS, no por sintaxis). Se verificó que el payload incrustado decodifica idéntico al paquete original. No se ejecutó el shell Mac ni el agente. No se cambió API, SQL, SSH, infraestructura o configuración. Esta utilidad temporal resuelve la preparación del comando: ahora falta solo ejecución Mac y, según su salida, habilitar identidad/endpoint/RBAC. Los detalles históricos de indisponibilidad de comando de abajo quedan supersedidos por esta entrega; el estado de T052 sigue BLOCKED, respuesta/identidad reales pendientes.

Handoff técnico: Coordinator → Development para preparar utilidad únicamente; Coordinator recibe entrega y solicita ejecución al PO en su Terminal Mac autorizada. Si devuelve PASS, se registra la línea JSON real y se continúa T053–T056 sin nueva autorización rutinaria de DEV. Tester completó pruebas independientes TEST-006-029 (14/14 catálogo, 25/25 SPEC006, 50/50 LocalDB); no acreditan agente ni cambian gates.

**Fecha/zona:** 2026-12-03 · America/Mexico_City  
**Ejecutor:** Coordinator — comprobación de acceso previa al handoff Development.  
**Destino solicitado:** contenedor Mantarraya API activo en Mac DEV.  
**Estado:** `BLOCKED` — no se hizo llamada a Foundry.

## Comprobación ejecutada

- Comando: `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182`.
- Resultado: SSH al peer terminó exit 255 con `Permission denied`; no se obtuvo sesión remota.
- Lectura del wrapper local `mantarraya-dev-ssh.sh`: las únicas operaciones aceptadas son `status`, `pull`, `stage` y `deploy`; cualquier otra operación termina con mensaje de acceso limitado. No se expone ejecución remota arbitraria ni `docker exec`.
- Por tanto, no fue posible entrar al contenedor ni comprobar endpoint, identidad de aplicación, scope/RBAC, versión o formato de respuesta. No se intentó otra IP ni una identidad interactiva.
- No se invocó Responses/Playground/modelo; no hubo acceso ni lectura de secretos, SQL, filas, credenciales o sesión personal. No se cambió el wrapper, SSH, contenedor, Azure, Foundry ni DEV.

## Reintento tras confirmación de IP del PO

- El PO confirmó que la conexión era `192.168.3.182`; se repitió `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182`.
- Resultado repetido: `ssh: connect to host 192.168.3.182 port 22: Permission denied`; exit 255. La autorización de la llave sigue sin funcionar.
- Comprobación local separada: sin listeners en `127.0.0.1:15009` ni `127.0.0.1:11433`; GET a Swagger por `15009` falló con `HttpRequestException`. Por tanto, el forward local tampoco estaba activo en esta sesión.
- No se intentó instalación de llave ni cambio del wrapper, porque eso modificaría acceso/infraestructura fuera del bloque aprobado. No se invocó Foundry.

## Comprobación solicitada por el PO: forwards y acceso directo

- Se ejecutaron por separado `Test-NetConnection 127.0.0.1 -Port 11433` y `Test-NetConnection 127.0.0.1 -Port 15009` desde el PowerShell de esta ejecución. Ambos avisaron `Invoke-CimMethod: El cliente no tenía acceso disponible a un recurso CIM`; el `TcpTestSucceeded=False` devuelto tras ese error no se toma como medición válida de la sesión Windows del PO.
- Una comprobación TCP alternativa de este proceso tampoco pudo conectar con `127.0.0.1:11433`. Swagger en `15009` quedó igualmente inaccesible desde el proceso de herramientas. Esto es una limitación observada de este contexto, no contradice la captura del PO que muestra SSMS conectado a `127.0.0.1,11433`.
- Se probó sin forwarding la conexión de sólo lectura `ssh -vv -o BatchMode=yes -o StrictHostKeyChecking=yes -o HostKeyAlias=192.168.3.152 -o PreferredAuthentications=publickey,password snivper@192.168.3.182 true`. SSH terminó en `connect to address 192.168.3.182 port 22: Permission denied` antes de mostrar `Authentications that can continue` u ofrecer una llave. Por tanto, este intento no llega al servidor SSH y **no permite determinar** si la llave/identidad está autorizada ni si la conexión interactiva usa password. No se solicitó ni se copió secreto.
- No se abrió ni reinició ningún forward, no se cerró SSMS y no se intentó ejecutar `docker exec`/Foundry.

## Revalidación con red autorizada y captura del PO

- La ejecución de `Test-NetConnection` se repitió con acceso de red aprobado para esta comprobación: `127.0.0.1:11433` TCP `True`; `127.0.0.1:15009` TCP `True`.
- `GET http://127.0.0.1:15009/swagger/index.html` respondió HTTP 200. La captura aportada por el PO muestra el Swagger UI en esa URL. La conexión SSMS a `127.0.0.1,11433` quedó intacta; no se cerró ni reinició ningún túnel.
- Con el usuario/HostKeyAlias del acceso directo (`snivper`, `HostKeyAlias=192.168.3.152`) se ejecutó el comando de sólo lectura `status` en modo no interactivo. SSH alcanzó el host y recibió los métodos `publickey,password,keyboard-interactive`, pero ningún método se autenticó en ese proceso (exit 255). No se usó contraseña ni se pidió/copió ninguna.
- Esto confirma que los forwards de esta sesión Windows sirven SQL/Swagger y que el acceso SSH directo conocido es interactivo; no acredita ejecución de shell remota desde Codex ni acceso al contenedor. La llave de ejecución automatizada no se ha autenticado. El preflight `faro-control-accesos` v4 aún no se ha ejecutado.

## Requisito mínimo para desbloquear T052

El custodio de Mantarraya DEV debe confirmar el peer vigente y restaurar la autorización de la llave restringida existente para `snivper`; luego habilitar una operación remota limitada a ejecutar una única solicitud sintética Responses desde el contenedor activo, permitiendo sólo agent `faro-control-accesos`, `agent_reference.version=4`, identidad Entra app ya configurada y salida saneada (status/campos de esquema/marcador). No se solicita shell general ni acceso a valores de secretos.

Si la solicitud obtiene 403 después de ejecutar, el custodio Entra/Foundry debe comprobar si el principal runtime ya tiene `Foundry Agent Consumer` en el scope individual del agente, permiso `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`. Sólo si falta, dicho custodio puede habilitar ese mínimo; no se pide Foundry User/Owner ni scope de suscripción/proyecto amplio.

## Efecto en el trabajo

T052 permanece BLOCKED. Por la puerta Q-020, Development no modifica todavía el flujo directo modelo→Foundry en API_dev. Se puede continuar el refinamiento documental y preparar las pruebas locales sin alterar el flujo. Al obtener T052 PASS, Coordinator handoff a Development para T053–T055 y luego QA independiente T056.

## Actualización tras confirmación del PO — diagnóstico de configuración en Mac

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Fuente:** confirmación directa del PO tras inspeccionar `mantarraya-dev` en la Mac.
- El PO confirmó que `.env.dev` carga `FaroChat__Foundry__ApiKey`; corresponde al flujo existente del modelo `faro-chat` y **no acredita** autenticación Entra ni autorización del agente.
- El diagnóstico realizado por el PO no detectó las variables estándar Entra revisadas. Esto deja **sin demostrar** una identidad utilizable; no basta para afirmar que no exista otro mecanismo (por ejemplo, identidad administrada). No se recibió ni se leyó ningún valor secreto.
- Revisión del source oficial local `D:\Proyectos\API_dev`: `RagChatFoundryOptions` documenta la API key, endpoint/modelo de `faro-chat`; `FoundryRagChatIntentClassifier` implementa la llamada directa al modelo. El SDD especifica `{project_endpoint}/openai/v1/responses` pero no registra el valor concreto del project endpoint ni el método runtime de identidad para el agent endpoint.
- Desde este proceso no hay autenticación SSH no interactiva ni canal limitado existente para ejecutar `docker exec` dentro de `mantarraya-dev`. No se usó `az login`, sesión personal, clave del modelo, Playground ni llamada al modelo como sustituto. No se hizo llamada Responses.
- **Resultado T052:** `BLOCKED` — identidad runtime y respuesta/JSON del agente v4 no comprobados; no se cambia el código.
- **Requisito y responsables:** (1) custodio Mantarraya DEV proporciona un comando/canal de una sola operación para ejecutar el preflight dentro del contenedor activo y confirma el mecanismo de identidad app configurado, sin exponer credenciales; (2) custodio de la configuración DEV identifica el endpoint no secreto del proyecto Foundry usado por el agent endpoint. El custodio Entra/Foundry interviene únicamente si la llamada autenticada devuelve HTTP 403: verificar/asignar `Foundry Agent Consumer` al principal runtime en el scope exacto del agente `faro-control-accesos`, con `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`.
- **Efecto:** no se puede construir un comando de invocación listo y exacto con la evidencia disponible sin inventar el endpoint o método de autenticación. No se solicita al PO compartir credenciales. Se conserva la puerta SDD: T053 depende de T052 PASS.

## Análisis del método histórico solicitado por el PO

- **Fuentes del proyecto:** SPEC 004 `spec.md`, `plan.md`, `quickstart.md` y `contracts/chat-query.md` establecieron para `faro-chat` el patrón `POST /openai/v1/responses` con `model=faro-chat`, usando `FaroChat__Foundry__ApiKey` desde `.env.dev` de Mac. La instrucción excluía imprimir/modificar la clave y separaba esa configuración de `AzureOpenAI__*`.
- El código fuente vigente confirma ese patrón: `FoundryRagChatIntentClassifier` usa la API key en el header `api-key`, y `RagChatFoundryOptions` contiene `ApiKey`, `Endpoint` y `Model`. Eso describe una llamada al **modelo**, no autentica el acceso al agente `faro-control-accesos` v4.
- **Resolución del aparente “mismo método”:** se puede conservar el transporte HTTP/Responses y el patrón de respuesta estructurada, pero no reutilizar la autenticación/model endpoint para invocación directa del agente. El Plan Q-020 requiere `{project_endpoint}/openai/v1/responses`, `agent_reference.version=4` y Entra. Microsoft especifica que agent endpoints no aceptan API keys; referencias consultadas: `https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-endpoint-authorization` y `https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/configure-agent`.
- La solicitud más reciente del PO (“usar el mismo método”) no se interpreta como revocación del límite explícito anterior que rechaza la clave del modelo como prueba de acceso al agente, ni del SDD Q-020 aprobado. No se cambia el contrato de autenticación sin una decisión específica.
- **Estado:** T052 continúa `BLOCKED`, no `PASS`. No se hace cambio de API ni se consume la API key para el agente. Para continuar hacen falta el mecanismo de identidad de aplicación disponible dentro del contenedor y el project endpoint no secreto; el custodio DEV los debe habilitar/confirmar. Si con esos insumos se obtiene 403, corresponde al custodio Entra/Foundry verificar `Foundry Agent Consumer` en el scope individual del agente.

## Coordinación adicional — intento del responsable actual

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. El PO asignó al Coordinator responsabilidad de coordinar y resolver T052.
- **Identificador operativo encontrado:** el runbook de Mac (`LEEME-CODEX.md`, `Mantarraya-Dev.ps1`, `mantarraya-dev-ssh.sh`) configura el servicio Compose `mantarraya-dev` bajo la cuenta macOS `snivper` y llave restringida `mantarraya_dev_codex_ed25519`. Las fuentes del proyecto no indican el nombre civil de la persona propietaria de esa cuenta. Google Contacts (`snivper`) y las búsquedas acotadas de Gmail/Drive por Mantarraya DEV no devolvieron un contacto humano/documento de custodio. No se enviaron mensajes a terceros.
- **Comprobación remota:** `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182` terminó exit 0 y respondió `Mantarraya DEV: Swagger responde en la Mac`.
- **Límite concreto del canal:** el wrapper remoto acepta únicamente `status`, `pull`, `stage` y `deploy`; el código se verificó. Ninguna acción habilita `docker exec`, inspección de entorno del contenedor o llamada Responses. La llave no es una shell administrativa. No se editó ni amplió el wrapper/`authorized_keys`, Compose o `.env.dev`.
- **Resultado identidad:** sigue `NO VERIFICADA`. La confirmación del PO solo acredita ausencia de las variables Entra estándar que revisó; no prueba ausencia/presencia de identidad administrada/federada. No se obtuvo principal runtime ni token, y no se probó RBAC. Swagger healthy no cambia ese resultado.
- **Requisito exacto para T052:** el dueño operativo de `snivper`/Mantarraya DEV debe proporcionar o ejecutar una acción remota limitada dentro del contenedor activo que (a) use su identidad app Entra, (b) obtenga token con audiencia `https://ai.azure.com/.default`, (c) invoque el project endpoint no secreto con `agent_reference` fijado a `faro-control-accesos` v4, y (d) emita solo status, versión y validación booleana del JSON. Si no existe identidad app runtime, el operador de Entra/identidad debe vincular una identidad de workload a `mantarraya-dev`; no basta el API key del modelo.
- **Permiso, solo ante 403:** custodio Entra/Foundry debe asignar/verificar `Foundry Agent Consumer` para ese principal en el recurso/scope individual del agent endpoint `faro-control-accesos`, permiso `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`. No solicitar privilegios de Owner ni cambios del agente.
- **Decisión:** T052 permanece `BLOCKED`. No se entrega un comando que use un endpoint supuesto o la model key, ni se cambia API para evitar la puerta. El registro del nombre real del custodio humano queda pendiente de que el propietario local lo identifique en sus registros administrativos; el dato técnico verificable es la cuenta `snivper`.

## T052 PASS real — 2026-12-03T17:45:40.6003590-06:00

El PO aportó ejecución del contenedor: EnvironmentCredential, HTTP 200, acción aclarar, JSON válido; header x-agent-version-override=4 solicitado. Respuesta SHA-256 1C73C75AAB003D396D10BD928EBE174A25EB76C4D643D0385DD981A4FAF3D83A. Evidencia exacta: T052-Mac-PASS-20261203-174540.json. Sin SQL ni textos/tokens/secretos reportados. La comprobación es del PO; Coordinator acepta evidencia requerida y transfiere T053/T054 a Development. Este PASS acredita invocación/contrato, no reformulación exitosa ni integración SP o QA. Gates de QA y cierre siguen sin promover.
