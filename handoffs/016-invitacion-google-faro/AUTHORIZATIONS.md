# Autorizaciones — SPEC016 Invitación Google automática para acceso Faro

## A-016-01 — Implementación SPEC016 en DEV

- **PO:** Vladimir.
- **Fecha:** 2026-12-16 · America/Mexico_City.
- **Orden observada:** «ADELANTE CON la implementacion de este SPEC».
- **Decisión:** aprobación para ejecutar el paquete SPEC016 vigente (`spec.md`, `clarify.md`, `plan.md`, `tasks.md`, `tests/test-plan.md`) en el destino declarado.
- **Alcance:** Angular local, API Mantarraya, SQL `MarVirtualDb_Dev` y cola/email ACS DEV solo si la configuración y destinatarios son de prueba y ya están autorizados. Incluye preparar y publicar la candidata API a DEV según T008, después de confirmar paquete exacto, smoke y salvaguardas.
- **Destino:** Angular local; API/SQL DEV de Mac mini por túnel documentado; ACS/cola exclusivamente DEV.
- **Límites:** sin producción, correos a usuarios reales, cambios de Google Cloud/ACS fuera de DEV, nuevos objetos de esquema/tablas/columnas, permisos, API paralela, costo relevante, commit/push o modificaciones a otras aplicaciones.
- **Condiciones:** T001/T002 verifican fuente vigente, preflight SQL y correo antes de cambios dependientes. No se guarda ni registra clave en claro; no se crea identidad por email. Si para cumplir hace falta exceder destino/alcance, detener esa parte y documentar la decisión concreta requerida.
- **Evidencia:** conversación del PO vigente; artefactos aprobados y estado en `CURRENT_TASK.md`.
