# Envío DEV de QUERY006

Con autorización **SDD007080**, se ejecutó una sola vez `Enviar` para el paquete revisado.

- Paquete SHA-256 antes y después: `73CBDF8356BD94B6149E6DDD3043F2CD0491B722E5B04526349C8F99EC48320D`.
- `pwsh.exe -NoProfile` devolvió código nativo `0`.
- El runbook recreó/inició `mantarraya-dev` y confirmó «Despliegue DEV validado por Swagger».
- `Estado`, también mediante proceso externo, devolvió código `0` y «Mantarraya DEV: Swagger responde en la Mac».
- Docker build reportó el tag `mantarraya-dev:rel-73cbdf8356bd94b6149e6ddd3043f2cd0491b722e5b04526349c8f99ec48320d`, manifest list `sha256:0e1c6b9b4cabe49811d59cd3d3cf9f887abf4606b0ca9f51684c6e4fea762f05`, config `sha256:e291d5fb64c1c5968bb19d8b371a5458bc43510855046ede7ab23ab928b366d5`, manifest de plataforma `sha256:e6042538e6e54015dcd08c4314057b964a9841e4df79671be96957df39b83aa4` y attestation `sha256:eba6e785929e94dd6d9d077a2c00ef370212826c930bb1bab19026eda1519169`. Se citan como digests del output Docker; no se inspeccionó el image ID del contenedor activo.
- El script mostró `curl: (52) Empty reply from server` durante su comprobación; continuó y confirmó Swagger validado, con exit 0. Estado confirmó Swagger después.
- No se hicieron consultas funcionales, SQL ni Reset. QA IAB de las consultas focales queda pendiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal QUERY006 | Coordinator / Tester | Candidata desplegada; Swagger disponible; QA funcional pendiente | Probar las cinco consultas focales desde IAB y registrar el dictamen independiente. |