# SPEC016 — Corrección y publicación Angular en ElFaro

**Fecha:** 2026-12-17, America/Mexico_City (UTC−06:00).  
**Estado:** PUBLICADO_Y_VERIFICADO, 2026-12-17 14:37 America/Mexico_City.  
**Orden PO:** «Listo la DB, listo el APi en Azure» y «Adelante con el Angular», continuando la publicación DB→API→Angular en ElFaro autorizada en este chat.

Bloque cliente: completar contrato `INVITATION_SENT`/`INVITATION_PENDING`, conservar Default Alerts y acceso production exclusivo Google, renovar challenge después de una respuesta de invitación, ejecutar regresiones/build y publicar únicamente `marvirtualweb/$web/ElFaro/` contra API TEST. Preparación verificable: DB y Swagger publicados cotejados, estados de UI con transporte/GIS simulados, copia production estática, respaldo previo y smoke público posterior.

No se cambian API/SQL/configuración/roles/secretos/infraestructura ni HINEBA; no se crean usuarios, se envían correos de prueba o se usa una identidad Google real. La orden habilita esta implementación y publicación Angular; no promueve a PASS la QA L3 funcional pendiente de la SPEC original. Git `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, con cambios previos; sin commit/push.

Entrega: 211 pruebas unitarias PASS, 12 escenarios de navegador con GIS/API simulados PASS, build production publicado con 22 archivos/44 huellas HTTP correctas, Google real visible y challenge 200 en tres contextos sin login real. DB/API publicados por PO cotejados. Respaldo previo de 25 archivos; otros 236 blobs y HTTP HINEBA idénticos. Reporte y límites en `DEV_REPORT.md`.
