# AC-009-23-NEG — gate de identidad T032-R

Fecha: 2026-12-10 America/Mexico_City.

No se abrió sesión A-CHAT ni se envió POST de negocio. El `Estado` permitido del runbook salió con código 0 y solo informó `Mantarraya DEV: Swagger responde en la Mac`; no expuso el tag o digest que sirve en el momento de esta prueba. El preflight oficial Web pasó (`FORM_HTTP=200 FORM_VISIBLE=true`, exit 0).

El paquete congelado de T032-R tiene SHA-256 `36FC02EDB63D2AA2C5FA10C8B31C73D046AE9CF9982E2CD36BE8F6F3D976C948`, tag documentado `mantarraya-dev:rel-36fc02edb63d2aa2c5fa10c8b31c73d046ae9cf9982e2cd36be8f6f3d976c948` y salida posterior de `Estado` registrada en T032-R. Sin embargo, el `Estado` actual no permite verificar que ese tag siga activo. La fuente `GuidedConversationController.cs` del staging T031-R y la fuente local coinciden, SHA-256 `B6CD92CED5741B8D2CF0F298219479ABF1C6E845F136A6041083375CC08156FE`; el código visible valida la whitelist antes del repositorio y responde 422 `UNSUPPORTED_FLOW`. Esa comparación acredita la fuente del paquete, no la identidad actual del servicio.

Se detuvo el caso antes del POST conforme a la condición de seguridad del despacho. No hubo login, llamadas API funcionales, historial antes/después, creación de marcador, captura, cancelación, SQL, retry o cambio remoto. El resultado histórico `run-02` (HTTP 400 `INVALID_REQUEST`) queda intacto y no se repitió.

Gate para reanudar: el mecanismo de Estado/solo lectura debe exponer tag y/o digest activo de `mantarraya-dev` que coincida con T032-R. No se solicita cambio de servicio desde Development.
