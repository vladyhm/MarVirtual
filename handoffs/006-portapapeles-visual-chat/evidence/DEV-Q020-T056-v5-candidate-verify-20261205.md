# T056 v5 — verificación de candidata y preflight del endpoint

**Fecha:** 2026-12-04 21:44 America/Mexico_City (2026-12-05 03:44 UTC)  
**Responsable:** Developer  
**Resultado:** candidata verificada; smoke directo v5 pendiente de ejecución desde el contenedor DEV. No se ejecutó `Enviar`.

## Base DEV y paquete candidato

- `Estado` del runbook: `Mantarraya DEV: Swagger responde en la Mac`.
- `Traer` generó `D:\Proyectos\API_dev\comparaciones\t056-v5-verify-20261204-213858\Mantarraya-Mac-20261204-213858.tar.gz`, SHA-256 `31FFB9D9FBAE727ADD19491014825CD7DC82AF5D5BF6DE9ACBB6D0E2352F93D6`.
- Los 118 archivos API del `Traer` son iguales por contenido textual normalizado a los 118 archivos del paquete fix13, SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`. Esto confirma que fix13 continúa siendo la base activa.
- El tar combinado preparado sigue con SHA-256 `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`, manifiesto SHA-256 `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`; no cambió desde `Preparar`.
- Cotejo actual contra el `Traer`: API 118/118 archivos; Utilerias 6/6; AlphaInventory 2/2. Sólo difieren tres archivos API: `Controllers/Rag/RagMarVirtualController.cs`, `Controllers/Rag/RagMarVirtualSelectablePresentation.cs` y `Services/FoundryRagChatIntentClassifier.cs`. El resto del contenido coincide. Los tres archivos candidatos coinciden con el código oficial `D:\Proyectos\API_dev` tras normalizar saltos de línea.
- La diferencia está acotada a las ocho correcciones locales Chat68, Q-011/caso03 email-only y el encabezado de versión del agente en 5. No se encontró una corrección local posterior omitida del paquete. El pin del runtime activo todavía es 4.
- La imagen ya preparada para ese mismo tar es `mantarraya-dev:rel-d6bb8ca5b6fd0d34b5175e9821f446e20bfa983178d1430d50ce00a6fa3fc841`; manifest OCI `sha256:0859528caf9c8e6b019b6829a9218070fe999a88f49f5d5083fc682c01f8d4bc`; config `sha256:5a6191da8852860af5401149135866e80b2d8f77892c7811113f8c0650ff63c2`.

## Regresiones locales repetidas

- `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter "Chat68 targeted fix13 intents"`: PASS 1/1.
- `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC006`: PASS 68/68.
- `dotnet build D:\Proyectos\API_dev\Mantarraya.sln --no-restore`: compilación correcta, 0 errores; 6 advertencias existentes relacionadas con ImageSharp y avisos previos.

## Gate de invocación directa v5

El PO confirma que `faro-control-accesos` v5 existe en `marvi-mno3bsdf-eastus2-project`. Esta confirmación no acredita una llamada exitosa a su endpoint. El túnel/llave disponible para Windows sólo permite las acciones `status`, `pull`, `stage` y `deploy`; no permite `docker exec`. Por lo tanto, no se puede hacer la llamada directa desde el entorno Windows sin usar otro canal o una sesión personal prohibida.

Se preparó `tools/T056-v5-preflight/T056-v5-preflight-mac.sh`, SHA-256 `177EC952CCC8C9A46F483DA045760C3E75F39E6373A4CB6823800491965E9EF2`. Es una utilidad de una sola llamada que corre dentro de `mantarraya-dev`, usa sólo credenciales app-only disponibles en ese contenedor, fija `x-agent-version-override: 5`, desactiva tools/almacenamiento, no llama SQL y no imprime token ni texto de respuesta. Pregunta usada: `Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?`. Emite solamente el estado HTTP, acción, hash del JSON y booleanos de preservación del correo/app. El payload tiene SHA-256 `725110A3F55EAB07197A9BBE572CBCB45E38F23B4EC5635BBAF3A372BF791AA9`; Bash `-n` pasó; el payload embebido se decodificó y coincidió con el tar. Una ejecución local en Windows terminó `IDENTITY_UNAVAILABLE` antes de HTTP, sin invocar Foundry; no se usó sesión personal.

**Paso manual mínimo:** copiar el archivo anterior a `~/Downloads` en la Mac mini y ejecutar en Terminal:

```sh
/bin/sh "$HOME/Downloads/T056-v5-preflight-mac.sh"
```

Devolver únicamente la línea JSON `T056_V5_ENDPOINT_PREFLIGHT`. El resultado requerido es `resultado=PASS`, `http=200`, `versionSolicitada=5`, `accion=reintentar`, `identificadorSinteticoPreservado=true` y `filtroAplicacionPreservado=true`. `IDENTITY_UNAVAILABLE` indica que el contenedor no obtuvo identidad; `PERMISSION_DENIED`/HTTP 403 indica invocación rechazada por permisos; cualquier otro resultado no habilita el despliegue. El script no instala herramientas ni reinicia servicios; elimina sus temporales al terminar.

## Secuencia y reversión

No se ejecutó `Enviar`, no se cambió el contenedor ni el pin, y no se realizó smoke API/SQL. Tras el preflight PASS, `Enviar` del paquete exacto y único destino `mantarraya-dev` está cubierto por PO-006-Q020-003. Antes se recalculará el SHA; después se verificará Swagger y versión/imagen. Si el smoke de catálogo o T056 falla funcionalmente, la reversión manual es volver a desplegar el paquete conocido fix13 de SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E` con el mismo runbook (pin v4). No alterar selector global, agente v4, endpoint, modelo, vision-model, SQL/SP/datos, permisos, Angular/UI o producción.
