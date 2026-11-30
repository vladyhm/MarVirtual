# Analyze — SPEC 003 Login Google Faro

**Fecha:** 2026-11-29 · `America/Mexico_City` · **Resultado:** READY_FOR_DEV.

## Coherencia de artefactos

- SPEC, Plan, Tasks, contrato, pruebas y migración candidate coinciden en L3,
  aplicación Faro, identidad Google externa y sesión Mantarraya.
- El login tradicional permanece fuera de cambio; se solicita regresión.
- El SP existente `Auth_GetUserScreens` sigue siendo el proveedor del menú; la
  autenticación Google no reemplaza los claims de Mantarraya ni la autorización
  de cada operación.
- SPEC exige `EmailActivated`, `SalesActivationStatus`, estado del usuario y
  membership; Plan/Tasks exigen mismos criterios también al renovar.
- El diseño no agrega columnas a `security.Users`; la migración candidate
  contiene sólo UserId/Provider/ProviderSubject/CreatedAt, PK compuesta y FK.
- No se reabrió ni cambió la SPEC 002 cerrada.
- SPEC/Plan/Tasks ahora comparten la secuencia B1 DB/SP → B2 Auth → B3 Angular.
  B1 entrega scripts de migración/SP con orden y rollback; sólo la migración de
  identidad tiene candidato actual. Los demás scripts dependen del inventario
  real de DEV y no tienen nombres de objetos inventados.
- `migrations/000-preflight-dev.sql` pasó en `MarVirtualDb_Dev` en solo lectura;
  confirmó el nombre exacto y devolvió metadatos, no filas de negocio.
- La prohibición de parámetros de negocio por path/query está en Clarify,
  SPEC, contrato, Plan, Tasks y caso G-022. `my-screens` conserva GET sin query
  y deriva el alcance de la sesión interna.

## Hallazgos y gaps

1. **Checkout local sin Git metadata:** el PO designó `API/Mantarraya.Auth.Api/`
   como API local de desarrollo. No se afirma equivalencia con un release remoto.
2. **DB verificada:** preflight autenticado confirmó `DB_NAME() =
   MarVirtualDb_Dev`; sólo leyó metadatos y no ejecutó cambios.
3. **Catálogo Auth parcial:** la app ELFARO existe y está activa con el Id
   designado por PO. La cuenta interna no tiene membership y la app no tiene
   roles/pantallas; el PO debe aprobar su bootstrap. No existe tabla de
   identidad externa ni SP de invitación/challenge.
4. **Google configuration:** el PO designó el Client ID de `.secrets` como el
   de `ElFaroWeb`/`ElFaroMV`; está disponible sin transcribirlo. El origen local
   es localhost:4200; host desplegado no encontrado.
5. **Anti-replay/CSRF:** el endpoint solicitado de login no basta para nonce
   iniciado por popup. Contrato propone un challenge de un uso y SP/caso
   transaccional; existen patrones locales de nonce en TURNNO, pero su esquema
   no debe reutilizarse automáticamente para auth de Faro. El diseño de challenge
   fue aprobado por C-009; falta incorporarlo en los scripts B1.
6. **Bootstrap y prueba:** el PO designó una cuenta interna elegible, proporcionó
   una cuenta Google denegada para la prueba negativa y aprobó el catálogo/grant
   inicial. No se ha asignado membership ni enviado invitación; el PO resolvió
   Q-004 autorizando la cola de correo existente para el destinatario verificado.
7. **Session storage:** el PO aprobó access en memoria y refresh en
   `sessionStorage`, que termina al cerrar la pestaña.

## Puerta de implementación

La solicitud del PO autoriza el alcance en DEV; la cuenta Google denegada,
catálogo/grant inicial y canal de invitación están resueltos. El operador,
código ELFARO, política challenge/session, target local y preflight DB están
confirmados. El bloque queda READY_FOR_DEV. Aún no se implementa login ni se
aplica migración; las pruebas de identidad permanecen pendientes.

## Métricas de cobertura

- Criterios funcionales CA-001…CA-011 trazados a tareas B1/B2/B3 y casos
  G-001…G-022.
- Riesgos L3: identidad, autorización, replay/CSRF, integridad SQL, sesiones,
  despliegue DEV; cubiertos por gates T001…T013.
- Sin preguntas materiales abiertas; inicio autorizado en DEV tras preflight
  actualizado y con QA L3 independiente al terminar los bloques.
- G-022 y scripts de SP no están listos para cierre; el preflight metadata sí
  pasó. Inicia implementación en DEV; QA aún no está ejecutada.
