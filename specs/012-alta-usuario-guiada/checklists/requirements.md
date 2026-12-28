# Checklist de requisitos — SPEC 012

**Estado:** 14/15 aspectos resueltos para desarrollo; endpoint, Roles, campos/captura sensible, activación sin correo, publicación DEV, política/hash y límites locales están cotejados y el PO aprobó iniciar. Falta completar fixture/preflight de API y preparar candidata antes de la prueba funcional.

- [x] Alcance de cuenta nueva o existente por correo.
- [x] Datos, máximos y constraints locales UserName/Email documentados con límite de evidencia.
- [x] Application, Role y Screens filtrados por identidad y ApplicationId común.
- [x] Preservación de perfil, CompanyId y Roles existentes.
- [x] Transacción de Users/ApplicationUsers/UserRoles e idempotencia requerida.
- [x] Cancelación, recuperación y no persistencia antes de Guardar.
- [x] Password solo para cuenta nueva mediante control temporal enmascarado, fuera del historial/logs/evidencia; Google no se presume creador de cuenta.
- [x] Alta heredada TPRefacciones descartada como implementación directa.
- [x] Cuenta nueva desde chat queda `EmailActivated=true`, fecha UTC y `SalesActivationStatus=1`, sin correo desde el flujo; las cuentas existentes conservan estos valores.
- [x] Flujo de captura sensible de Password aprobado para cuenta nueva; exclusión de persistencia especificada.
- [x] Cotejo local de política/hash, límites Name/Phone; el login de integración se verifica en TP-012-01.
- [x] Regla PO: administrador autorizado puede conceder todos los Roles de todas las Aplicaciones; validar autorización en servidor (C-012-02).
- [x] Aprobación PO de inicio de implementación, 2026-12-13.
- [ ] Preflight/cotejo de API y preparación del fixture/candidata antes de TP-012-01.
- [x] Publicación futura en DEV autorizada por PO si se requiere tras aprobar paquete y gates; producción excluida.
