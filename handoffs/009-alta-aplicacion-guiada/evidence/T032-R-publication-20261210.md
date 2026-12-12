# T032-R — publicación del paquete T031-R

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Autorización:** PO-009-010, aprobación expresa vinculada al SHA exacto. **Estado:** `PASS` según salida de `Enviar` y `Estado` del runbook.

## Paquete autorizado

- Ruta: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\SPEC009-application-guided-candidate-T031-R-20261210.tar.gz`.
- SHA-256 verificado antes de `Preparar`, antes de `Enviar` y después de `Enviar`: `36FC02EDB63D2AA2C5FA10C8B31C73D046AE9CF9982E2CD36BE8F6F3D976C948`.
- No se reconstruyó ni sustituyó el artefacto. Tag de runbook: `mantarraya-dev:rel-36fc02edb63d2aa2c5fa10c8b31c73d046ae9cf9982e2cd36be8f6f3d976c948`.

## Secuencia observada

1. `Preparar`: el hash previo coincidió. BuildKit terminó el build y mostró el manifest list `sha256:d28697e35000ad2dd067262b4b1a1e0ba60fac98ed16bda725f6a809c95e1b45`; el runbook emitió `Imagen preparada, API sin cambios: 36fc02edb63d2aa2c5fa10c8b31c73d046ae9cf9982e2cd36be8f6f3d976c948`. No apareció el error del runbook `Operacion DEV incompleta`.
2. La envoltura PowerShell exterior produjo una excepción propia porque comprobó `$LASTEXITCODE` después de invocar un script PowerShell y encontró el valor vacío. La revisión read-only del flujo de `Mantarraya-Dev.ps1` mostró que su estado real se decide mediante `$p.ExitCode`; el flujo no emitió su error y sí emitió el resultado preparado. No se repitió `Preparar`.
3. `Enviar`: se recalculó y confirmó el mismo SHA. El runbook hizo la acción autorizada una sola vez; BuildKit registró el mismo tag y manifest list `sha256:ad31386c14d8d55d49563b78c0db21daf7a16a3cabbd1a7cf7df7919bb1e0d86`. Este digest difiere del de `Preparar`; se conservan ambos valores como salida de cada build y no se afirma identidad de manifest entre acciones. El contenedor `mantarraya-dev` fue recreado e iniciado.
4. Durante `Enviar` apareció `curl: (52) Empty reply from server` en el reinicio. La misma ejecución del runbook continuó y terminó con `Despliegue DEV validado por Swagger: 36fc02edb63d2aa2c5fa10c8b31c73d046ae9cf9982e2cd36be8f6f3d976c948` y exit 0.
5. `Estado` posterior terminó exit 0 con `Mantarraya DEV: Swagger responde en la Mac`. No se hizo otra petición para comprobar rutas funcionales ni smoke. El SHA del tar posterior permaneció idéntico.

## Rollback y límites

El runbook reportó éxito final; no activó rollback y no se ejecutó rollback manual. No hubo SQL/preflight nuevo, llamadas funcionales, smoke, QA Tester, acceso a producción, cambios a `.env.dev`/Azure/infraestructura/permisos, commit ni push. La evidencia acredita la publicación y disponibilidad de Swagger reportadas por el runbook, no una ejecución funcional de los seis endpoints ni QA L3.
