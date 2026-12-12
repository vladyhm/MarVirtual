# DEV-006-Chat68 fix05 — envío a Mantarraya DEV

Fecha/zona: 2026-12-04 · America/Mexico_City. Responsable: Development.

- Paquete: `evidence/SPEC006-Chat68-fix05.tar.gz`.
- SHA-256 verificado localmente antes del envío: `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`.
- Acción: `Mantarraya-Dev.ps1 -Accion Enviar -Paquete <paquete>` mediante el runbook de acceso DEV.
- Resultado del runbook: `Despliegue DEV validado por Swagger: eb511ae95da899ed02d53b8d48cb93d33f84554b470e259253158fb6a883dc80`.
- Confirmación posterior `Mantarraya-Dev.ps1 -Accion Estado`: `Mantarraya DEV: Swagger responde en la Mac` (túnel detectado en `192.168.3.182`). El comando `Estado` no expone SHA/tag activo; el SHA del artefacto desplegado queda sustentado por la salida de `Enviar`, no por `Estado`.
- Durante el primer probe del despliegue apareció `curl: (52) Empty reply from server`; el runbook continuó y terminó reportando Swagger validado. La consulta independiente posterior a `Estado` confirmó Swagger disponible.
- No se ejecutó retest de Tester ni se alteraron SQL, Angular, producción o permisos.

Siguiente acción: Tester puede iniciar el retest independiente Angular de los 12 casos Chat68 corregidos en fix05; conservar los FAIL hasta su cotejo.
