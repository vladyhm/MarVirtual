# Analyze — SPEC 003 Login Google Faro

**Fecha:** 2026-11-29 · `America/Mexico_City` · **Resultado:** IN_DEVELOPMENT, BLOCKED en B1.

## Coherencia de artefactos

- SPEC, Plan, Tasks, contrato, pruebas y scripts candidatos coinciden en L3,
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
  Development preparó nueve scripts B1 y pasó sólo parseo `SET PARSEONLY` con
  ejecución deshabilitada. Esto no demuestra compilación ni validez operacional;
  la aplicación del primer DDL fue rechazada por permisos en DEV.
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
6. **Bootstrap y prueba:** el PO aprobó el grant inicial y el canal de correo
   existente, pero la conexión ACS de Development está vacía. No se ha asignado
   membership ni enviado invitación; el canal no se usa hasta contar con
   configuración DEV segura.
7. **Session storage:** el PO aprobó access en memoria y refresh en
   `sessionStorage`, que termina al cerrar la pestaña.

## Resultado de Analyze y puerta actual

El alcance aprobado continúa siendo DEV; se mantienen la cuenta Google de
prueba denegada fuera de archivos, el código ELFARO, el grant inicial Faro y la
política challenge/session. El preflight autenticado confirmó
`MarVirtualDb_Dev`. Development preparó scripts B1 y pasó sólo validación
sintáctica deshabilitando ejecución. Al intentar el primer DDL, SQL Server
denegó `CREATE TABLE` a la identidad disponible; la verificación posterior
confirmó que no quedaron objetos ni grant parcial. El acceso alterno para DDL
no está autorizado y el intento de revisión de otras credenciales fue detenido
por la revisión automática de permisos. La configuración ACS DEV está vacía.

**Resultado: IN_DEVELOPMENT / BLOCKED en B1.** No se ha iniciado Auth ni
Angular, no hay migración aplicada y no se envió correo. T004/T005 bloquean B2 y
B3 por dependencia proveedor→consumidor. Para reanudar, un operador autorizado
debe ejecutar los scripts en `MarVirtualDb_Dev`, revisar el smoke y entregar un
proveedor de correo exclusivamente DEV para la prueba del flujo de invitación.

## Métricas de cobertura

- Criterios funcionales CA-001…CA-011 trazados a tareas B1/B2/B3 y casos
  G-001…G-022.
- Riesgos L3: identidad, autorización, replay/CSRF, integridad SQL, sesiones,
  despliegue DEV; cubiertos por gates T001…T013.
- No quedan preguntas funcionales materiales; existen acciones de entorno
  necesarias para superar B1 y probar el canal de invitación. QA L3 queda
  pendiente después de la implementación completa.
- G-022 y scripts de SP no están listos para cierre; el preflight metadata sí
  pasó. La implementación está bloqueada en B1; QA aún no está ejecutada.
