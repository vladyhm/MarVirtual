# T035/T037 — regresiones de consulta del catálogo

Fecha: 2026-12-12 · America/Mexico_City

## Cambios

- T035: con la frase «Busca las pantallas de la aplicación RUTTO», el resolver `APPLICATION_SCREEN` admite un nombre/código explícito no incluido en la lista de aliases y conserva el valor como `ApplicationQuery`. También cubre un nombre de varias palabras. Sin «aplicación» explícita, RUTTO no salta la desambiguación vigente. Se conserva el comportamiento de nombres conocidos TURNNO y aliases existentes.
- T037: se agregó `busca(?:r)?` al resolver `COMPANY_APPLICATION` existente. La frase «Busca las aplicaciones de Transportes El Minero» conserva `CompanyQuery=transportes el minero`.
- Ningún cambio a SQL, esquemas, datos del catálogo, permisos o contrato HTTP. No se presume que RUTTO o Transportes El Minero existan o estén activos.

## Pruebas/build

Comando focal: `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter 'SPEC005 Faro screens'` — exit 0, 1/1 PASS. El mismo caso verifica T034 «Buscar las pantallas de la aplicación TURNNO», T035/RUTTO, un nombre de Aplicación multi-palabra, la desambiguación sin calificador y T037.

Build API: `dotnet build --no-restore D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj` — 0 errores; seis advertencias NU1902/NU1903 existentes de ImageSharp.

Controller SHA-256 `41C812873799E2D0D2493331E07553E956354A8031C8DD96053FAA9957CAA2F7`. Test SHA-256 `50E643DF298E7BC6602C2D028BDE05D1796EC842DCA7EDD4AEF3A72EAD109CC4`.

## Candidato/publicación DEV

Paquete combinado `D:\Proyectos\API_dev\staging\SPEC010-screen-query-followups-20261212-193000\SPEC010-screen-query-followups-candidate.tar.gz`, SHA-256 `21FDC85077C78568D980C434CD912105335F18FB1068E6DAF0C56054755AC3F6`. Staging parte del candidato anterior T034 ya publicado, conserva ese fix y añade únicamente T035/T037; el controller del paquete coincide byte a byte con el controller probado. Se inspeccionó el tar y se encontraron las dos expresiones corregidas.

`Preparar`: tag `mantarraya-dev:rel-21fdc85077c78568d980c434cd912105335f18fb1068e6daf0c56054755ac3f6`, manifest list `sha256:10ff98f4187c2d6025afd8609a8b6ac422f59887cc1b1d31b61a0369af7abfa5`. `Enviar` usó el mismo SHA de paquete, recreó/inició el contenedor y el runbook reportó “Despliegue DEV validado por Swagger”; durante el chequeo interno apareció `curl: (52) Empty reply from server`. Manifest list de Enviar `sha256:c54c1be8c8f72b4956f213222a5331b22f7f3dd9cf1fc88ac4f0eed861c2b8a6`, distinto del manifest reportado por Preparar pese a conservar el SHA del paquete. `Estado` posterior indicó que Swagger responde. Sin rollback.

No se hizo `/chat` runtime: el transcript normal persiste y no hay cleanup exacto documentado. Tampoco se consultó SQL ni se alteró catálogo. Por tanto, no se afirma que RUTTO/Transportes El Minero existan ni que sus consultas devuelvan filas; los parsers filtran al resolver/SP existente y las pruebas son deterministas locales.
