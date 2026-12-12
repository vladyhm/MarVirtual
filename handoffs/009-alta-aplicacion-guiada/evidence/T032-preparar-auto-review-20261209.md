# T032 — gate Preparar rechazado por auto-review

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `BLOCKED` antes de Preparar y Enviar. No se intentó una vía alternativa.

- GET de documentación a la ruta exacta ya establecida por T001-C: `http://localhost:15009/swagger/RAG-MarVirtual/swagger.json`, HTTP 200; OpenAPI `RAG-MarVirtual`/`v1`, 9 paths.
- Ausentes los seis POST del contrato candidato: `/api/RAG-MarVirtual/guided-conversation/v1/open`, `/cancel`, `/api/RAG-MarVirtual/application-registration/v1/view`, `/capture`, `/status` y `/confirm`.
- Paquete congelado verificado antes de solicitar Preparar: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-20261209-181129\SPEC009-application-guided-candidate-20261209.tar.gz`, SHA-256 `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`. No se reconstruyó, sustituyó ni modificó.
- Se solicitó exclusivamente `Mantarraya-Dev.ps1 -Accion Preparar -Paquete <paquete congelado>`. La llamada a `exec_command` fue rechazada por auto-review antes de ejecutar el comando. Razón exacta: “Preparar transfiere el paquete fuente a mantarraya-dev y muta el entorno remoto; el transcript no contiene una aprobación confiable del usuario para enviar ese payload específico, pese a que el desarrollo y el túnel fueron autorizados.”
- Por el rechazo no hubo transferencia, compilación candidata, despliegue, `Enviar`, reinicio ni llamada a rutas de negocio. `Estado`/GET observado previamente solo confirmó Swagger, no demuestra que el contrato esté desplegado.
- No se usó otra ruta o herramienta para evadir el bloqueo. Se necesita aprobación confiable del usuario al envío de este paquete específico a `mantarraya-dev` para reanudar T032. T033, smoke y QA siguen sin iniciar.
