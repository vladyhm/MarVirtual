# Candidata combinada Chat68 + Q-011, pin 5 — Preparar

**Fecha:** 2026-12-04 21:30 America/Mexico_City  
**Responsable:** Development  
**Destino:** Mantarraya DEV, acción de runbook `Preparar` únicamente; no enviado.

## Fuente y composición

Se ejecutó `Mantarraya-Dev.ps1 -Accion Traer` y se obtuvo la referencia activa `Mantarraya-Mac-20261204-212909.tar.gz`, SHA-256 `DF3A9BC72B25451FA9BD29D2E0EDB9D6E4BB0A24C44EACB842368B0BAB58A277`. Desde esa copia fresca se creó staging separado. El cotejo de los componentes antes de aplicar deltas fue API 118 archivos, Utilerias 6/6 y Hineba.AlphaInventory 2/2. El delta runtime contiene exactamente tres archivos:

- `RagMarVirtualController.cs`: Q-011 caso03 y las ocho correcciones locales Chat68 10,15,34,35,49,50,54,56.
- `RagMarVirtualSelectablePresentation.cs`: proyección USER email-only Q-011/caso03.
- `FoundryRagChatIntentClassifier.cs`: `x-agent-version-override: 5` para `faro-control-accesos` cuando se publique la versión v5 autorizada.

Los otros 115 archivos API, los 6 de Utilerias y los 2 de AlphaInventory coinciden con la extracción fresca. No se añadieron pruebas al paquete de runtime; las regresiones permanecen en el proyecto de tests y fueron corridas localmente. El caso51 queda sin parche hasta contar con causa de HTTP503.

## Verificaciones locales

- `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 targeted fix13 intents"`: PASS 1/1.
- `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter SPEC006`: PASS 68/68.
- `dotnet build Mantarraya.sln --no-restore`: build correcto, 0 errores; 6 avisos preexistentes de ImageSharp y avisos existentes de nulabilidad/obsolescencia.
- Pin verificado en el staging: `x-agent-version-override` = `5`.
- Los resultados son pruebas técnicas locales; no acreditan smoke HTTP/SQL/Foundry/Angular ni QA independiente.

## Paquete, manifiesto y Preparar

- Paquete: `D:\Proyectos\API_dev\staging\SPEC006-chat68-q011-pin5-fixes-20261204.tar.gz`.
- SHA-256 antes de `Preparar`: `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`.
- SHA-256 después de `Preparar`: `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`.
- Tamaño: 187,047 bytes; entradas de archivo: 126.
- Manifiesto: `D:\Proyectos\API_dev\staging\SPEC006-chat68-q011-pin5-fixes-20261204-manifest.json`; SHA-256 `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`.
- Tag preparado: `mantarraya-dev:rel-d6bb8ca5b6fd0d34b5175e9821f446e20bfa983178d1430d50ce00a6fa3fc841`.
- OCI manifest list: `sha256:0859528caf9c8e6b019b6829a9218070fe999a88f49f5d5083fc682c01f8d4bc`.
- OCI config: `sha256:5a6191da8852860af5401149135866e80b2d8f77892c7811113f8c0650ff63c2`.
- Salida de runbook: `Imagen preparada, API sin cambios`.

El código del runbook confirma que `Preparar` ejecuta la acción `stage`: almacena el tar de staging y construye la imagen etiquetada `rel-<sha>`; sólo `Enviar/deploy` vuelve a etiquetar `mantarraya-dev:mac-arm64` y ejecuta `compose up`. No se ejecutó `Enviar`, `Estado`, reinicio ni smoke. El runtime sigue con pin 4 según la evidencia vigente de Coordinator. Durante la comprobación posterior, un wrapper PowerShell trató `$LASTEXITCODE` vacío como error después de que el runbook informó éxito; se verificó el SHA final del paquete, que permanece idéntico, y el segundo `Preparar` terminó con la salida exitosa indicada arriba.

## Gates y pendientes

- No activar ni enviar este paquete hasta que el operador autorizado de Foundry DEV confirme la publicación de `faro-control-accesos` v5. T056 sigue FAIL/BLOCKED hasta smoke real por API normal con pin 5 y resultado esperado.
- Caso51 sigue FAIL y requiere el extracto saneado de `mantarraya-dev` del 2026-12-05 01:46:04–01:46:26 UTC con excepción/código para corregir la causa confirmada.
- Los ocho fallos anteriores de fix13 y el FAIL de Q-011/caso03 permanecen históricos; esta preparación no constituye despliegue ni QA. Tester debe retestear sólo después de habilitar la v5 y desplegar la candidata correspondiente.
- No se tocaron Foundry, Azure, SQL/SP, datos, fixtures, permisos, Angular/UI, secretos, configuración, infraestructura fuera de la acción `Preparar` autorizada ni producción.
