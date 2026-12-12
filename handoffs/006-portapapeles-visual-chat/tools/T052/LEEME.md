# T052 — prueba desde el contenedor DEV

Fecha: 2026-12-03 · America/Mexico_City. Responsable de preparación: Development; ejecución Mac: PO mediante `docker exec`, autorizada en el chat. El ejecutable independiente no carga el host API ni conecta a SQL. La llave SSH restringida queda intacta.

## Ejecución exacta

1. Copiar `T052-preflight-mac.sh` a Descargas de la Mac. Es autocontenido: incluye el diagnóstico .NET 8 y sus dependencias publicadas; no descarga ni instala herramientas.
2. Pegar en Terminal: `/bin/sh "$HOME/Downloads/T052-preflight-mac.sh"`.
3. El prompt acepta el project endpoint `https://<cuenta>.services.ai.azure.com/api/projects/<proyecto>` o la URL Responses del agente `faro-control-accesos`, sin query. Es configuración pública/no secreta. Si se desconoce, pulsar Enter: primero se probará la identidad y, si hay token, se usará configuración de endpoint ya existente en el contenedor o se devolverá `ENDPOINT_REQUIRED`. La URL del modelo sin `/api/projects/` no es válida para esta prueba.
4. Devolver **solo la línea JSON** que empieza por `{"prueba":"T052"`. No copiar env, logs, credenciales ni tokens.

El runner verifica que exista el servicio Compose `mantarraya-dev` activo, copia únicamente la utilidad a `/tmp/faro-t052.*`, la ejecuta mediante `docker exec` y limpia los temporales con trap al terminar. No monta perfiles del host ni modifica binarios/configuración del API. No usa SSH. Si el proceso recibe SIGKILL puede quedar un temporal con solo binarios públicos del diagnóstico; no persiste tokens allí.

## Identidad y llamada

Credenciales de aplicación permitidas: `EnvironmentCredential` (secreto o certificado ya configurados), `WorkloadIdentityCredential` y `ManagedIdentityCredential`. Azure CLI, PowerShell, Visual Studio, navegador, broker y caché personal quedan excluidos al construir la lista explícita de credenciales. El token solo reside en memoria; se rechazan tokens delegados con claim `scp`. Audiencia: `https://ai.azure.com/.default`.

La solicitud va al endpoint directo `/api/projects/{proyecto}/agents/faro-control-accesos/endpoint/protocols/openai/responses?api-version=v1`, con header `x-agent-version-override: 4` según la indicación expresa del PO. No altera el selector de versión del agente. Se envía la pregunta sintética `¿Qué roles tiene el usasario qa-t052@example.invalid?`, `store=false`, `stream=false`, `tool_choice=none`. La utilidad hace exactamente una petición Responses, sin retry ni retorno al modelo. Solo imprime resultado/status/acción/hash; no imprime textos del agente o token. `versionSolicitada=4` documenta el header enviado, no una comprobación independiente del runtime interno de Azure.

## Interpretación y acción

| Resultado | Qué acredita | Acción concreta |
|---|---|---|
| `PASS` | Token de aplicación, HTTP exitoso y JSON válido con `accion`, `consultaReformulada`, `mensajeAlUsuario` | Coordinator registra la línea JSON como evidencia T052; Development continúa T053–T055 y Tester T056. |
| `IDENTITY_UNAVAILABLE` | Ninguna de las credenciales app comprobadas obtuvo token | Habilitar identidad dedicada propuesta `mantarraya-dev-faro-agent` (nombre propuesto, no recurso existente): application/service principal de Entra para el backend DEV, con certificado o federación de workload configurada por canal autorizado en `mantarraya-dev`. Requiere un operador con permiso de crear/administrar esa app en Entra y el operador de configuración de Mantarraya DEV. Coordinator es responsable de seguimiento; el PO puede ejecutar la habilitación solo si dispone de esas facultades. No se inventa el nombre de otro administrador. No compartir valores por chat. |
| `IDENTITY_UNUSABLE` | Hay configuración o error de autenticación pero no token app-only utilizable | Operador Entra de la app revisa tenant/client ID, vigencia del certificado/secreto o federación y su disponibilidad en runtime; no cambiar RBAC como remedio de autenticación. |
| `PERMISSION_DENIED`, HTTP 403 | Foundry recibió y rechazó la invocación | Operador con `Role Based Access Control Administrator`, `User Access Administrator`, `Owner` o permiso equivalente para asignar roles verifica `Foundry Agent Consumer` al principal runtime en scope individual del agente. DataAction: `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`. Estos son roles del operador que habilita, no privilegios que se otorguen a la app. |
| `AUTHENTICATION_REJECTED`, HTTP 401 | Token rechazado por el endpoint | Revisar audiencia `https://ai.azure.com`, tenant y esquema AzureRbac/Entra con el administrador del endpoint; no asumir falta de RBAC. |
| `ENDPOINT_REQUIRED` | Se obtuvo token app-only pero falta destino configurado | Copiar URL no secreta de Responses en la ficha del agente Foundry y repetir el comando con esa URL en el prompt. No hace falta proporcionar credenciales. |
| `REQUEST_FAILED` | Una petición rechazada/fallida; incluye status HTTP | Revisar ruta/versión/protocolo (400/404), cuota (429) o servicio (5xx); no concluir automáticamente falta de rol. |
| `INVALID_RESPONSE` | HTTP exitoso pero el JSON/contrato no pasó | Inspeccionar contrato de la v4 por canal autorizado, sin copiar respuesta completa al reporte ni cambiar agente. T052 no pasa. |
| `TIMEOUT`, `PREFLIGHT_ERROR`, `RUNNER_ERROR`, `RUNTIME_ERROR` | No se completó la comprobación | Resolver el prerrequisito nombrado; no promover T052 ni ejecutar un fallback al modelo. |

## Validación del preparador

Publicación local .NET 8 exitosa usando `Azure.Identity` 1.14.2 (dependencia ya existente en Mantarraya); warning NU1900 por feed de vulnerabilidades inaccesible. Ejecución local sin credencial produjo JSON saneado `IDENTITY_UNAVAILABLE`; **no representa ejecución en Mac ni PASS de T052**. La identidad de la aplicación DEV no se ha comprobado. El runner para Mac requiere la ejecución manual solicitada; no se declara probado en Mac antes de recibir su resultado.

Fuentes: [configuración del agente](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/configure-agent), [autorización del endpoint](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-endpoint-authorization). La fijación por header está indicada expresamente por el PO en la instrucción que autorizó esta utilidad.

## Resultado real y runner corregido — 2026-12-03

El PO ejecutó el payload desde mantarraya-dev a las 17:25:40-06:00: IDENTITY_UNAVAILABLE, credencial=null, http=null. No hubo petición al agente. La extracción funcionó con docker exec -i tar --no-same-owner --no-same-permissions; se incorporó al runner actual. Ahora Enter usa por defecto el endpoint confirmado del proyecto marvi-mno3bsdf-eastus2-project. SHA-256 del runner corregido: 94CC218657A6B1EA829147425C91D0492E9ED1745880C55B2E897DE86C535454. El hash original de DEV_ENTREGA.md corresponde a la primera entrega, conservada en snapshots. La solicitud de habilitación concreta está en ../../T052_SOLICITUD_IDENTIDAD.md. No hace falta repetir la prueba hasta que esté disponible la identidad app.
