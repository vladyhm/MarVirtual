# Autorizaciones PO — SPEC 009

Registro append-only. Cambios posteriores no eliminan ni reescriben decisiones anteriores.

## PO-009-001 — ampliar y publicar la API aprobada en mantarraya-dev

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó: «Sí, autorizo la ampliación del SPEC 009 y la publicación en mantarraya-dev. Indícale a Tribu 09 que Development lo ejecute y continúe las pruebas sin pedirme comandos».
- **Alcance:** ampliar SPEC/Plan/Tasks para incluir la preparación y publicación a DEV de la API ya aprobada para SPEC009; cotejar el paquete exacto, pruebas/regresiones, staging, reversión, `Preparar`, `Enviar` del mismo paquete, health/Swagger y rutas acordadas. Preparar fixtures sintéticos y reset compatibles y continuar T001/T015/T019/T021/T028 según dependencias. El PO no ejecuta comandos rutinarios.
- **Destino:** únicamente el servicio existente `mantarraya-dev` en DEV, por `Mantarraya-Dev.ps1` y su túnel vigente.
- **Límites:** producción, cambios a `.env.dev`/Azure/infraestructura, cambios de permisos, commit y push siguen excluidos. No reconstruir ni sustituir el paquete después de su identificación; no desplegar si fallan pruebas, reversión o precondiciones. Cualquier migración SQL se mantiene dentro de los objetos/destino aprobados y el preflight SQL; un cambio adicional de alcance se detiene y se presenta al PO.
- **Secuencia:** Development realiza Traer/comparación en carpeta aparte, prueba el API, valida staging/layout, registra SHA de paquete, prepara rollback, ejecuta Preparar, despliega el mismo paquete una vez, verifica y revierte si falla. Coordinator registra evidencia/rutas y continúa trabajo dependiente; Tester mantiene dictamen L3 independiente cuando se liberen sus gates.
- **Seguimiento:** T031–T033 incorporadas a Tasks. Esta autorización no convierte Swagger/rutas en PASS funcional, no elimina los criterios de la matriz y no cierra la SPEC.
