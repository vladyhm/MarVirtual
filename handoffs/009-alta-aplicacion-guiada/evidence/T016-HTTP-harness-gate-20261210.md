# T016-HTTP — límite del harness aprobado para integrar fixture y API

**Estado:** `BLOCKED_BEFORE_SESSION`; este despacho no ejecutó login, SQL, fixture ni API. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Hallazgo de alcance

- El harness T016 `T016-http-angular-capability-20261209.mjs` solo abre sesión y consulta el componente Angular; no prepara ni conserva fixture para llamadas de negocio.
- El runner SQL/SP aprobado `T016-application-expiry-owned-20261209.sql` crea el flujo y opera el estado `EXPIRED`, prueba las reglas almacenadas y cancela/verifica el borrado dentro de la misma ejecución. No expone un modo de dejar el fixture vivo para que la misma sesión A-CHAT invoque HTTP, ni un setup/reset separado que el runner cliente pueda coordinar.
- El resultado T016 SQL/SP PASS anterior corresponde a un fixture ya limpiado. No hay un fixture existente disponible según la evidencia; no se reutilizó ni se repitió.
- El encargo más reciente restringe el cambio a modificar mínimamente el harness ya aprobado y ordena detenerse si el ciclo setup/API/reset requiere un mecanismo fuera de ese alcance. Sin un fixture T016 vigente o un setup/reset aprobado que preserve la propiedad del fixture, no se puede probar Capture/Confirm con la única sesión autorizada sin introducir otro runner.

## Acciones y límites

No se inició sesión en este despacho ni se emitieron solicitudes. Se retiraron cuatro borradores propios no ejecutados que habrían creado un nuevo wrapper/harness; no quedan scripts de fixture de esta continuación. No se tocó la fuente API/Angular, SQL, puertos, secretos, reportes ajenos, ni se hizo commit/push.

## Habilitador concreto

Proveer un fixture Application T016 `EXPIRED` sintético, propio y activo con view/operation correlacionables para la sesión A-CHAT, o autorizar explícitamente una extensión acotada del runner T016 existente que agregue setup y reset exactos alrededor de Capture/Confirm en una sola `runLocalQaCase`. Esa extensión debe conservar preflight/actor guard, no abrir/cancelar por API y limpiar cualquier Application sintética propia si Confirm resultara exitoso.

## Referencias y hashes

- Harness capability T016 `T016-http-angular-capability-20261209.mjs`: SHA-256 `7722882AA19DDF0696CB9A31774EE989A01877611F5BD1B1C0D247539BC83057`.
- Runner SQL/SP T016 `T016-application-expiry-owned-20261209.sql`: SHA-256 `10BA7F0EA94ACDD5A7DA713AF01B9B01F3167943FC33F89ED838EBCD3B2613B2`.
- Resultado SQL/SP T016: `T016-DEV-application-expiry-20261209.md`, SHA-256 `8FB7F38FE962F538EF6264D832B610562A2C7640BB5C897DA25AB75C4C36CB05`.
