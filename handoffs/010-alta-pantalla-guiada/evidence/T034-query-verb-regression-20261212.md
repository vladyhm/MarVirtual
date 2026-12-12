# T034 — regresión del verbo «Buscar» en consulta de Pantallas

Fecha: 2026-12-12 · America/Mexico_City

## Hallazgo y cambio

La pregunta reportada «Buscar las pantallas de la aplicación TURNNO» no coincidía con `TryResolveApplicationScreensQuestion`: la expresión aceptaba otros verbos de consulta, pero omitía `buscar`. El controller local previo coincidía byte a byte con el controller del snapshot activo de Mac. El cambio mínimo agregó `busca(?:r)?` al grupo de verbos aceptados. La prueba existente `FaroScreensClarification` ahora incluye la frase reportada y verifica la intención `APPLICATION_SCREEN`, dirección `LEFT_TO_RIGHT`, aplicación `TURNNO` y salida `SCREEN`.

## Verificación

- Suite focal: `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter 'SPEC005 Faro screens'` — exit 0, 1/1 PASS.
- Build API: `dotnet build --no-restore D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj` — 0 errores; advertencias preexistentes de dependencias ImageSharp y nulabilidad no relacionada.
- Snapshot de API activa antes del cambio: `D:\Proyectos\API_dev\comparaciones\20261212-184500\Mantarraya-Mac-20261212-184500.tar.gz`, SHA-256 `0DFD1F38050BA018734240642BCD2B212AE6416710E460837D6312D51382579F`. Controller local y activo pre-change coincidían en SHA-256 `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`.
- Controller corregido SHA-256 `E7866E288611ABB3D5DE4488FBE4D34F452CEC0DB5AD2A95C2859B7584850043`.
- Test modificado SHA-256 `000ACB3076A31D2B9045CC328F9EB026A3DFC2F4D2EFDE28229379EFBA0754FF`.

## Paquete y publicación DEV

El paquete se construyó desde una copia separada del snapshot activo y el único cambio probado, para evitar incluir las diferencias preexistentes de `API_dev`. El staging validó las tres carpetas del formato Docker requeridas por el runbook. Paquete `D:\Proyectos\API_dev\staging\SPEC010-buscar-pantallas-20261212-185200\SPEC010-buscar-pantallas-candidate.tar.gz`, SHA-256 `93B65F6268BA6669993A18E4242B4469800363985A34DBA88A1B148CBC3EF43F`. Se inspeccionó el archivo del controller dentro del tar; contiene `busca(?:r)?`.

`Preparar` reportó tag `mantarraya-dev:rel-93b65f6268ba6669993a18e4242b4469800363985a34dba88a1b148cbc3ef43f`, manifest list `sha256:041114aec77e261dcc6eedfd8442d13cb8dd6f0a8bf44a56078fd5e44c17916c` y “Imagen preparada, API sin cambios”. `Enviar` revalidó el mismo SHA, recreó/inició el servicio y el runbook reportó despliegue validado por Swagger; durante el chequeo interno imprimió `curl: (52) Empty reply from server`. Manifest list observado en Enviar: `sha256:a5ff9f1b37727ccd1b472f9320ed514622b6e49cc5bb144efd9f55a45a91465f`. `Estado` posterior confirmó que Swagger responde. No hubo rollback, cambio SQL, producción ni query funcional.

## Límite del retest de la consulta normal

No se envió POST `/chat`: el controlador persiste cada turno con `SaveAnswer()` y `MARVIRTUAL.Chat_SaveConversationTurn`; `/context/clear` solo limpia contexto (`MARVIRTUAL.Chat_ContextClear`) y no elimina el transcript. No se encontró una ruta aprobada que borre exactamente una conversación normal. La consulta sintética dejaría mensajes de prueba persistidos, así que se detuvo antes del POST conforme al límite de autorización. El fix parser se cubre localmente y el deploy tiene health/Swagger, pero la respuesta funcional TURNNO/RUTTO sigue sin verificar en DEV. Para retestar hace falta un mecanismo aprobado de cleanup exacto o autorización explícita para conservar ese transcript sintético.
