# SPEC010 — sinónimos compartidos y consulta de pantalla específica

Fecha: 2026-12-13 (America/Mexico_City)

## Hallazgo

El resolver de roles por usuario ya consumía `RagChatCatalogLanguage.ListingVerbs`, pero la lista no registraba `enlista` ni `enlistame`; por eso «enlista los roles de …» se desviaba a una aclaración. Se incorporaron ambas formas a la lista compartida. No se agregó un listado paralelo local en el resolver.

La nueva captura mostró además que «busca la pantalla principal en RUTTO WEB» no es solo un problema de sinónimo: faltaba resolver el filtro combinado de nombre de Pantalla y Aplicación. Se añadió una ruta determinista que reutiliza `ListingVerbs` y produce `APPLICATION_SCREEN` con `SubjectQuery=principal` y `ApplicationQuery=RUTTO WEB`. No modifica SQL ni datos.

## Verificación

Prueba focal oficial:

`dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore --disable-build-servers -- --filter "SPEC010 role and user query phrases accept all registered verbs"`

Resultado: 1/1 PASS. Recorre los 16 verbos compartidos y valida consultas de roles por Aplicación, usuarios por Aplicación y una Pantalla por nombre con Aplicación explícita. La regresión de roles por correo ejecutada previamente pasó 1/1. El build DEV de la candidata final terminó sin errores; conserva advertencias de ImageSharp/Nulabilidad ya presentes.

## Publicación

La candidata se derivó de `role-query-dev-candidate` (snapshot de Mac activo ya validado antes del cambio T048), con solo los dos archivos del vocabulario/resolver actualizados. El paquete exacto usado por Preparar y Enviar es `SPEC010-role-query-synonyms-v3.tar.gz`, SHA-256 `CA5C1ABD97B6ED696A7D4329D14C7FE906FE6E44B37C817E2CFE469C9BD07A54`. Preparar PASS; Enviar recreó/inició `mantarraya-dev` y reportó Swagger validado; Estado posterior: «Mantarraya DEV: Swagger responde en la Mac». Durante reinicio apareció `curl: (52) Empty reply from server`, pero el runbook terminó validando Swagger y el Estado posterior fue saludable.

No se envió `/chat` ni se hizo una prueba funcional en el navegador después del despliegue; se evita persistir otro transcript. La prueba confirma el enrutamiento local para las frases, no su respuesta runtime ni las filas actuales del catálogo. Sin SQL, alta o cambios de permisos.
