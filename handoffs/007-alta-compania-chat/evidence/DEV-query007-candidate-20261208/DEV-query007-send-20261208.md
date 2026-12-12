# Envío DEV de QUERY007

Con autorización **SDD007081**, se ejecutó una sola vez `Enviar` con el paquete aprobado.

- SHA-256 del paquete antes y después: `DF376D98D85C94C167E4954D28AB42C78B6FE1C29EEA6C262C58AAA2CEC70511`.
- `pwsh.exe -NoProfile` devolvió código nativo `0`.
- El runbook recreó/inició `mantarraya-dev` y confirmó «Despliegue DEV validado por Swagger».
- `Estado`, ejecutado como proceso externo, devolvió código nativo `0` y «Mantarraya DEV: Swagger responde en la Mac».
- Docker build reportó tag `mantarraya-dev:rel-df376d98d85c94c167e4954d28ab42c78b6fe1c29eea6c262c58aaa2cec70511`, manifest list `sha256:979daf6809b67f319535a3aedde6f831ae72ebd638351115f527875640e955da`, config `sha256:eb05c39ec64f3ac291e0a6c7f0a64c198b8abbfc2103280dd2a00595f9e6eb61`, manifest plataforma `sha256:65302bf3756da9281ddcda73d9e3d05b2236415bb7a3d249f2dd4579cb8487bc` y attestation `sha256:103b9859a749af56f83b03336b180d3407897b02f20d9b5f8f4b08c1e63c0c8a`. Son digests informados durante Docker build, no una inspección posterior de imagen/contenedor activo.
- El script mostró `curl: (52) Empty reply from server` durante la comprobación; después confirmó Swagger validado y terminó con código 0. Estado confirmó Swagger.
- No se hicieron consultas funcionales, Browser, SQL o Reset. No se alteró la asignación temporal A-SIN-CHAT. QA IAB de QUERY007 queda pendiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal QUERY007 | Coordinator / Tester | Candidata desplegada; Swagger disponible; QA funcional pendiente | Probar etiqueta de rol tras elegir aplicación desde IAB y registrar el dictamen independiente. |