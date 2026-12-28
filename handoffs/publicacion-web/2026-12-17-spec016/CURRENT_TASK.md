# SPEC016 — Preparación para Azure

**Fecha:** 2026-12-17, America/Mexico_City (UTC−06:00).  
**Estado de esta entrega:** PREPARACION_COMPLETA; SQL y publicación API pendientes de ejecución.  
**Orden PO:** «Revisa el SPEC16, lo nuevo que se desarrollo, vamos a subir a AZURE. 1. DB modificaciones, prepara el SCRIPT con los cambios 2. API revisa que ya esten en API_DEV para publicar».

Alcance ejecutado: lectura de SPEC016, fuente Windows y candidata DEV; preflight/lectura Azure; preparación del instalador, verificación y reversa para `sql-mantarraya/MarVirtualDb`; build/pruebas/preparación local de API_dev para publicar desde Visual Studio a API TEST. No se ejecutan migraciones, publicación API/Angular, cambios de configuración/permisos, envíos de correo, usuarios temporales, login Google real ni escrituras de negocio.

La orden autoriza esta preparación de destino Azure; no modifica la autorización de ejecución DEV ni el estado IN_DEVELOPMENT/QA L3 pendiente de la SPEC original. No se actualizan decisiones SDD, cierre ni reportes ajenos. Ver `DEV_REPORT.md`, `RESULTADO.json` y `releases/azure-faro/SPEC016/README.md` desde la raíz del workspace.

## Actualización posterior — Angular

El PO confirmó DB/API publicadas y ordenó continuar Angular. Se cotejaron ambos proveedores y se completó/publicó el cliente en `ElFaro/`, incluido el pendiente `INVITATION_PENDING`. Estado vigente de esa entrega y evidencias: `web-publicada/CURRENT_TASK.md`, `web-publicada/DEV_REPORT.md` y `web-publicada/RESULTADO.json`. Los resultados de preparación de esta carpeta conservan su fecha y no representan una ejecución SQL/API realizada por el agente.
