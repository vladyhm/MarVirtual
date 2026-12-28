# Checklist de calidad — SPEC016

**Estado:** paquete aprobado A-016-01 · desarrollo DEV · L3.

- [x] Problema y resultado de usuario claros.
- [x] Login de identidad vinculada separado de primera vinculación.
- [x] Criterio de autorización `ELFARO` activo y mensaje visible solicitado por PO definidos.
- [x] Email Google se utiliza solo si verificado; código sigue requerido para vincular `sub`.
- [x] Clave de un uso, hash, secreto fuera de UI/logs y exposición prohibida especificados.
- [x] Sin creación de cuenta/membership/roles/pantallas en este SPEC.
- [x] Reusar ruta, almacenamiento y procedimientos Google existentes; ACS síncrono para tener resultado terminal; no API paralela.
- [x] Flujo principal, casos negativos, replay, error de correo y accesibilidad en test-plan.
- [x] Riesgos L3 de enumeración, correo, credenciales y respuesta incierta documentados.
- [x] Pruebas con cuenta y buzón sintéticos DEV, no correos/cuentas reales.
- [ ] Configuración/runtime ACS DEV y entrega a mailbox QA sintético comprobados por Development (T002; fuente/contrato ya cotejados, falta prueba de entrega).
- [x] Contrato final de acuse, reintento, vigencia y fallo post-envío conciliado (T003/T004).
- [x] Aprobación explícita del PO para implementar el paquete SPEC/Clarify/Plan/Tasks/test-plan en DEV (A-016-01, 2026-12-16).
- [x] Contrato técnico ACS terminal, transacción/lock y lookup cotejado antes de B2 (T001–T004).

**Resultado:** 13/14 completos. A-016-01 aprobó implementación y publicación de la API solo en DEV. Único pendiente de preparación técnica: confirmar configuración y entrega ACS con buzón sintético QA; no se envían correos a destinatarios reales ni se crean objetos SQL.
