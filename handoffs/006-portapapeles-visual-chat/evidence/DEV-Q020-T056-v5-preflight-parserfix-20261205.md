# T056 v5 — corrección del parser del preflight

**Fecha:** 2026-12-05 America/Mexico_City / 2026-12-05 UTC  
**Responsable:** Developer  
**Estado:** utilidad corregida y validada localmente; repetir el preflight desde `mantarraya-dev`. T056 sigue bloqueado antes de `Enviar`.

## Hallazgo del primer preflight Mac

El PO compartió una ejecución con `EnvironmentCredential`, HTTP 200, versión solicitada 5 y hash de respuesta `172B2D4079B13DDBE7BC8F3D9BAF74347CBD762A9340DACB0E4999A5F1597903`. El runner informó `INVALID_RESPONSE` / salida con tipo no permitido. La causa fue un defecto del propio preflight: rechazaba `reasoning`, aunque el parser de producción admite `message` y `reasoning`, ignora el contenido `reasoning` y extrae sólo `output_text` de `message`. No se infiere un fallo del agente a partir de ese resultado.

## Cambio acotado y validación

Se modificó únicamente `tools/T056-v5-preflight/Program.cs`; no se tocó API, configuración Foundry, código del agente, candidato, pin runtime, SQL, datos o servicios. El parser del diagnóstico ahora sigue la política de producción: permite ítems `message`/`reasoning`, descarta `reasoning`, recopila únicamente `output_text`, respeta `output_text` de nivel raíz, valida objeto JSON, propiedades únicas y el contrato `accion` / `consultaReformulada` / `mensajeAlUsuario`, y rechaza tipos/herramientas ajenos. La salida no expone texto de respuesta ni token.

- `dotnet publish tools/T056-v5-preflight/T056V5Preflight.csproj --configuration Release --output tools/T056-v5-preflight/publish-v5-parserfix-20261205`: PASS.
- `dotnet tools/T056-v5-preflight/publish-v5-parserfix-20261205/T056V5Preflight.dll --self-test`: PASS; `reasoningIgnorado=true`, `tipoHerramientaRechazado=true`, `filtrosLiteralesPreservados=true`.
- Una ejecución local normal del runner en Windows produjo `IDENTITY_UNAVAILABLE` antes de HTTP; no hubo llamada a Foundry ni uso de identidad personal.
- Bash `-n`: PASS. El contenido base64 embebido coincide byte por byte con el payload tar.

## Archivo actualizado y repetición

- Runner actualizado: `tools/T056-v5-preflight/T056-v5-preflight-mac-parserfix-20261205.sh`.
- SHA-256 del runner: `9E77E35A74F9A8FBAA6AA2821A6B59A36F0C7D52A2014F14C18883F3D27AA93A`.
- Payload SHA-256: `D75B0BC7CC87A0583AB87FBA25964E468790EFFC1D271D5A739F1A250BA462BA`.
- Copiar el runner actualizado a `~/Downloads` en la Mac mini y ejecutar una vez:

```sh
/bin/sh "$HOME/Downloads/T056-v5-preflight-mac-parserfix-20261205.sh"
```

Devolver únicamente su línea JSON. PASS requiere HTTP 200, `versionSolicitada=5`, JSON contractual válido, `accion=reintentar`, `identificadorSinteticoPreservado=true` y `filtroAplicacionPreservado=true`. Una aclaración válida u otro resultado no autoriza el despliegue pin5; continuar sólo tras analizar el resultado. El runner hace una petición, no reintenta, no llama SQL y limpia los temporales al terminar.

El runner SSH sigue sin ofrecer `docker exec`; el paso Mac es necesario para usar la identidad app-only residente en el contenedor sin sesión personal.

## Estado de la API / siguiente paso

No se desplegó ni se activó el pin. La API sigue con override 4 y la candidata pin5 continúa preparada. Al recibir la respuesta de preflight corregida se verifica la condición de preservación/acción; sólo si pasa se ejecuta `Enviar` del paquete inmutable SHA `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`, luego los dos smoke API normales solicitados y rollback manual al paquete fix13/pin4 si el smoke funcional falla. No iniciar Tester hasta resultado requerido. Snapshot del reporte antes de este addendum: `evidence/snapshots/DEV_REPORT-before-T056-v5-parserfix-20261205.md`, SHA-256 `C6D4862985E753DDF9A05989E3A2C71DADB9ACAF86B4B413FDEECAE3A9970F8C`.
