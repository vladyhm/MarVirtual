# T042 — mensaje cuando la aplicación no tiene pantallas

Fecha: 2026-12-12 · America/Mexico_City

## Cambio local

En el resultado vacío de `APPLICATION_SCREEN` con `ApplicationQuery` explícita, el controller consulta el selector activo existente. Si el nombre o código coincide con una aplicación activa, responde exactamente `Esta aplicación no tiene pantallas asociadas.`. Si no existe coincidencia activa, conserva el mensaje genérico. Las relaciones distintas no pasan por esta rama. No se modificaron SQL, SP, permisos ni catálogo.

## Cobertura

`Spec010ScreenRegistrationContractTests.ApplicationScreenEmptyResultCases` comprueba: aplicación activa coincidente → mensaje específico; sin coincidencia activa → genérico; otra relación → genérico. No ejecutó consultas SQL, HTTP, `/chat` ni fixtures.

## Verificación

- Suite contractual SPEC010: anteriormente reportada PASS, 82 passed / 0 failed, model/source only. Una invocación posterior no volvió a compilar y terminó con salida genérica; no reemplaza ni invalida el PASS previo. No hubo cambios de código después del PASS.
- Build API posterior: PASS, 0 errores, 6 advertencias NU1902/NU1903 preexistentes de ImageSharp.
- SHA-256 controller: `035B4C7C4DCA99A1B126093434B6ABBA330308A1C6BF71775DF49F512D11B83A`.
- SHA-256 pruebas de contrato: `B778679DB184F39DE9AC11AD78AC5E1A596F1BFD9E2726718DE6B08C4C2D4B3A`.

## Límite

El texto específico se valida mediante helper determinista con la lista de aplicaciones activas simulada; no demuestra comportamiento de catálogo DEV ni reemplaza una comprobación funcional desde Faro.
