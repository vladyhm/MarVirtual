# Habilitación de ELFARO y administrador — autorización PO

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable Development. Nivel L3. Estado ADMIN_APLICADO / GOOGLE_BLOCKED.

Orden PO: «Sí, ejecuta el script para habilitar ELFARO y asignar FARO_ADMIN a vladyhm@gmail.com. Después verifica que pueda entrar con Google, sin afectar HINEBA».

Autoriza ejecutar exactamente la propuesta `../2026-12-16-web/PROPUESTA_050_ACCESO_NO_EJECUTAR.sql`, que crea aplicación ELFARO y rol/pantalla, membresía y asignación de administrador a la cuenta existente. Levanta el pendiente previo solo de ese administrador/aprovisionamiento. Destino `sql-mantarraya/MarVirtualDb`; interfaz `https://mar-virtual.com/ElFaro/#/login` y API TEST. No autoriza modificar HINEBA, sus permisos, estado de usuarios ni grants amplios de API, crear cuentas, relajar Google o simular una identidad.

Tareas: preflight autenticado independiente y snapshot de relaciones ajenas; ejecutar transacción aprobada; comparar snapshot; probar challenge Google y pantalla; vincular cuenta mediante flujo Google aprobado si necesita invitación. El inicio de sesión Google interactivo requiere acción del titular y no se acredita mediante token sintético. No se muestran secretos, nonces, códigos o tokens en logs/reportes/chat.

Preflight: base/servidor/identidad SQL verificados en `before.json`; una cuenta elegible, cero ELFARO/rol/membresía, cero identidad Google vinculada. PITR de Azure confirmado Online, earliestRestoreDate 2026-12-09T18:16:47.705942+00:00. Se conservaron huellas de estados de usuarios y relaciones de todas las otras aplicaciones, incluida HINEBA/HINEBAAPP. No se ejecutarán fixtures ni operaciones de negocio.

Sin commit/push, cambios de código API, publicación adicional o cierre SDD. El selector SPEC014 no se altera.

Actualización 2026-12-16T12:24:59.473226-06:00: 050 ejecutado, administrador/membership/pantalla confirmados; siete huellas ajenas idénticas. Challenge200; login bloqueado por origen Google no autorizado y SQL208 del SP de elegibilidad que referencia RUTTO.Operador ausente. PO autoriza agregar origen; Google Cloud espera autenticación manual. Propuesta 061 probada en LocalDB con 3 PASS; aprobación adicional solicitada, sin ejecución Azure. Ver DEV_REPORT.md.

2026-12-16T12:35:28.454772-06:00: origen agregado por PO y verificado en Chrome escritorio/móvil: challenge200 + botón Google200 sin rechazo. 061 continúa preparado sin autorización de ejecución; falta resolver ese SP y la vinculación de identidad.

PO: «Si corrige», tras la propuesta 061 y el error del popup. Autoriza continuar la corrección acotada de acceso, incluida 061 preparada; se anunció al PO antes de ejecutar. URL real confirmada: https://www.mar-virtual.com/ElFaro/#/login. Se normalizará ElFaro al origen autorizado sin www, sin configuración global ni cambios HINEBA.
