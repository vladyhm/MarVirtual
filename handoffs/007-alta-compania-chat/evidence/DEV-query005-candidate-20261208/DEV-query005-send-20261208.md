# Envío DEV de QUERY005

Con autorización **SDD007078**, se ejecutó una sola vez `Enviar` con el paquete previamente preparado.

- Paquete SHA-256 antes y después: `574BAE5FCF5F4B390217B65EB45D4F5A016AD2305490747CD61AA4237E822A65`.
- Proceso externo `pwsh.exe -NoProfile`: código nativo `0`.
- Salida del runbook: contenedor `mantarraya-dev` recreado/iniciado y «Despliegue DEV validado por Swagger».
- `Estado` en proceso externo: código nativo `0`; «Mantarraya DEV: Swagger responde en la Mac».
- Docker build reportó tag `mantarraya-dev:rel-574bae5fcf5f4b390217b65eb45d4f5a016ad2305490747cd61aa4237e822a65` y manifest list `sha256:439c1042207ec621a82b95b99dab2ff24957c75ed48c3d4fd8fb06dd85be2204`. El output también reportó config `sha256:0a9c65e933ca1a5e7101db7762d0ac0406d679c3209946294d8f4b261e41ce27` y attestation `sha256:454891963cc6c64bc04695a190c67cb133bed55a147355ff3381a1721d0e725d`. Son digests reportados por Docker durante el build; no se inspeccionó después el image ID del contenedor activo.
- La salida del script incluyó un `curl: (52) Empty reply from server` transitorio; el mismo runbook continuó y declaró Swagger validado. La consulta separada `Estado` confirmó Swagger disponible.
- No se consultó el flujo de alta ni se usó SQL. La membresía temporal A-SIN-CHAT y demás fixtures no fueron tocados.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retestar QUERY005 por IAB | Coordinator / Tester | Paquete desplegado y Swagger disponible; QA funcional pendiente | Verificar la consulta de pantallas afectada y regresiones aprobadas desde IAB; emitir dictamen propio. |