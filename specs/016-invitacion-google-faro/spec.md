# SPEC 016 — Invitación Google automática para acceso Faro

**Estado:** `IN_DEVELOPMENT` por aprobación PO A-016-01, 2026-12-16 · America/Mexico_City. La verificación técnica B1 precede a cambios de proveedor/consumidor.  
**Nivel:** L3 — autenticación, autorización, datos de cuenta y emisión de credencial de invitación.  
**Fecha:** 2026-12-16 · America/Mexico_City.  
**Destino aprobado:** Angular local y API Mantarraya/SQL/ACS DEV por túnel; producción excluida.

## Objetivo

Después de que Google autentique una cuenta en el acceso a Faro, determinar si el correo verificado corresponde a una cuenta interna elegible con membresía activa de `ELFARO`. Si no tiene acceso, mostrar «Sin acceso a ELFARO». Si sí lo tiene pero todavía no vinculó su identidad Google, enviar al correo interno registrado una clave de invitación de un solo uso para completar la vinculación. Las cuentas Google ya vinculadas continúan iniciando sesión normalmente.

## Historias y escenarios

### US1 — Ingresar con identidad Google ya vinculada (P1)

Como usuario autorizado de Faro, quiero continuar con Google sin recibir invitaciones repetidas para acceder a mi cuenta ya vinculada.

**Prueba independiente:** callback Google real contra DEV con identidad vinculada y membresía Faro elegible; comprobar login normal, sin mensaje de invitación ni correo nuevo.

1. **Dado** un `sub` Google vinculado a una cuenta interna elegible con membresía `ELFARO` activa, **cuando** Google retorna una credencial válida, **entonces** Faro crea la sesión normal y no emite ni envía una invitación.
2. **Dado** que la identidad vinculada pierde elegibilidad o membresía, **cuando** vuelve a autenticarse, **entonces** Faro deniega el acceso sin emitir invitación.

### US2 — Emitir invitación a miembro Faro aún no vinculado (P1)

Como usuario con acceso activo a Faro pero sin identidad Google vinculada, quiero recibir por correo una clave segura después de autenticarme con Google para completar el primer vínculo.

**Prueba independiente:** cuenta sintética elegible con membresía `ELFARO` activa y sin identidad Google; Google retorna email verificado, el correo de invitación llega al destinatario interno, el usuario captura el código y completa el vínculo una sola vez.

1. **Dado** un email Google verificado que corresponde inequívocamente a una cuenta interna elegible con membresía `ELFARO` activa y sin identidad vinculada, **cuando** la API valida la credencial y el challenge, **entonces** genera una clave aleatoria de un solo uso, registra sólo su hash, crea la invitación ligada al `UserId`/`ELFARO` y la envía al correo interno registrado mediante el mecanismo de correo aprobado.
2. **Dado** que ACS confirma el envío, **cuando** la UI recibe el resultado, **entonces** muestra que envió la clave al correo registrado y permite capturarla para reintentar Google y completar la vinculación.
3. **Dado** un callback repetido antes de consumir la clave, **cuando** solicita otra invitación dentro de la ventana vigente, **entonces** no genera una pila de claves activas ni envía correo repetido sin aplicar la política de reenvío aprobada.
4. **Dado** que la clave es válida, **cuando** se repite el flujo Google con el código, **entonces** se consume una sola vez y la vinculación se completa atómicamente.

### US3 — Denegar sin emitir invitación a quien no tenga acceso Faro (P1)

Como plataforma, quiero impedir que una cuenta sin acceso a `ELFARO` reciba una invitación o descubra datos internos.

**Prueba independiente:** credencial Google válida de correo sin cuenta interna, cuenta inelegible, sin membresía o con membresía inactiva; comprobar mensaje requerido, cero invitaciones y cero correos.

1. **Dado** que el correo verificado no resuelve una cuenta interna elegible con membresía `ELFARO` activa, **cuando** Google retorna autenticación válida, **entonces** la UI muestra «Sin acceso a ELFARO» y no se crea ni se envía invitación.
2. **Dado** un token o challenge Google inválido, vencido, replay o audiencia/origen no permitido, **cuando** se procesa el callback, **entonces** no hay lookup con efecto lateral, invitación, correo ni sesión.

## Requisitos funcionales

- **FR-001:** iniciar la búsqueda únicamente después de verificar en el servidor firma, issuer, audience, expiración, `sub`, nonce y `email_verified` de la credencial Google, junto con el challenge vigente de `ELFARO`.
- **FR-002:** encontrar una cuenta interna por el email verificado de Google usando semántica exacta y no ambigua, cotejada con el esquema/collation. El email se utiliza para encontrar el destinatario y comprobar elegibilidad; no crea la identidad externa ni concede acceso por coincidencia de correo.
- **FR-003:** aceptar la emisión solo cuando la cuenta existe inequívocamente, está activa, no bloqueada ni eliminada, tiene `EmailActivated=1`, `SalesActivationStatus=1`, y su membresía de aplicación `ELFARO` está activa.
- **FR-004:** si no existe elegibilidad o membership Faro activa, devolver el resultado que produce el mensaje visible «Sin acceso a ELFARO», sin revelar si existe una cuenta global ni detalles de estado; no emitir, enviar, crear sesión o vincular.
- **FR-005:** si la identidad externa ya está vinculada y mantiene elegibilidad, seguir el login existente sin enviar una invitación nueva.
- **FR-006:** para una identidad aún no vinculada elegible, emitir la clave con el procedimiento/almacenamiento de invitaciones existente, ligada al `UserId` interno y `ELFARO`; persistir únicamente el hash y conservar vigencia y uso único actuales. Enviar el mensaje por el servicio ACS síncrono existente y esperar su resultado terminal antes de afirmar el envío.
- **FR-007:** el navegador nunca recibe la clave en respuesta, URL, almacenamiento persistente o logs; solo el destinatario la recibe por correo. El usuario la captura en el campo de invitación ya existente y reintenta Google para completar la vinculación actual.
- **FR-008:** no emitir una nueva invitación cuando exista una invitación vigente no consumida. Devolver un estado `INVITATION_PENDING` que indique revisar el correo vigente, sin afirmar un envío nuevo ni crear otra clave. No ampliar la vigencia por reintentos.
- **FR-009:** errores, cuenta ausente, membership ausente/inactiva y errores de correo no exponen PII, código, tokens, `sub`, ni existencia/campos de otras cuentas.
- **FR-010:** el envío se ejecuta en servidor mediante ACS existente; una transacción SQL exterior y un bloqueo de aplicación por destinatario contienen la creación de la invitación hasta que ACS confirme. Si el envío falla, se revierte la invitación y se devuelve `INVITATION_UNAVAILABLE`; Angular no envía directamente ni accede a SQL.
- **FR-011:** no crear una API paralela, proveedor de correo, buzón, columnas o tablas nuevos salvo que Analyze pruebe una carencia del diseño vigente y el PO apruebe expresamente el cambio de alcance.
- **FR-012:** la UI usa alertas Default existentes con variante apropiada: `success/info` para envío confirmado, `warning` para demora recuperable y `danger` para «Sin acceso a ELFARO» o error genérico. El estado no se reporta como enviado hasta obtener acuse del mecanismo de correo.

## Límites

- El acceso vigente de usuarios vinculados no cambia.
- No se crean cuentas internas, membresías, roles ni pantallas; este flujo solo invita a una cuenta que ya tiene acceso Faro.
- No se concede `ELFARO` a partir de una credencial Google ni se vincula la identidad automáticamente por email.
- No se envía a un correo distinto al email interno verificado asociado a la cuenta autorizada.
- Sin producción, cambios a Google Cloud/ACS fuera de DEV, secretos visibles, credenciales/códigos en evidencia, cambios de otras aplicaciones o bitácora administrativa.

## Riesgos y edge cases

- Email Google no verificado, distinto al correo interno o con más de una coincidencia: no emitir ni enviar; mantener denegación genérica.
- Usuario existe, pero no tiene membresía `ELFARO`, la tiene inactiva o falla alguna condición de elegibilidad: mensaje «Sin acceso a ELFARO», sin identificar la condición interna.
- Invitación vigente/replay: no acumular códigos ni invalidar inadvertidamente el correo aún vigente.
- Error al insertar invitación, al encolar o al enviar correo: evitar estados en los que se confirme envío no realizado o quede una clave activa inaccesible; recuperar o permitir reintento sin duplicar invitaciones.
- Carrera entre callback y alta/revocación de membresía o vínculo Google: volver a validar autorización al consumir la invitación y completar el vínculo.
- Límite de solicitudes y abuso automatizado: aplicar control existente, no inventar valores de configuración sin medir el estándar vigente.

## Entidades relevantes

- Cuenta interna `security.Users` y membresía `security.ApplicationUsers` para elegibilidad Faro.
- Aplicación `ELFARO` para delimitar el permiso.
- Identidad Google persistida por `security.UserExternalIdentities` (o equivalente comprobado).
- Invitación Google de un uso vigente ligada a usuario y aplicación, almacenada con hash.
- Challenge/nonce Google vigente y mensaje/correo procesado por la cola de correo existente.

## Criterios de éxito

- **SC-001:** 100% de callbacks de identidad ya vinculada y elegible crean la sesión existente sin correo de invitación adicional.
- **SC-002:** 100% de cuentas sintéticas elegibles sin identidad reciben un único correo con clave de un solo uso; la clave no aparece en UI, respuesta API, logs ni evidencia.
- **SC-003:** 100% de casos sin membresía Faro, inelegibles, no verificados o con identidad/challenge inválido reciben el resultado de denegación esperado y dejan cero invitaciones/correos/sesiones nuevos.
- **SC-004:** el código solo vincula una vez al usuario y a `ELFARO`; el replay es rechazado y no genera otra sesión o identidad.
- **SC-005:** un error del proveedor de correo no anuncia envío exitoso y puede recuperarse sin duplicar ni dejar una invitación inaccesible.

## Supuestos registrados para Clarify

- Una identidad Google ya vinculada no recibe clave; usa su login normal.
- La búsqueda inicial usa exclusivamente un email devuelto por Google con `email_verified=true`; el email no sustituye el código en la operación de vinculación.
- “Enviar el correo” significa esperar el resultado terminal de `AcsEmailService.SendHtmlAsync` en DEV; encolar en el `EmailBackgroundQueue` en memoria no acredita entrega y no se usa para este flujo.
- Se reutiliza el SP/almacenamiento vigente de invitación y challenge. El callback Google recibe un resultado explícito `UNLINKED` vs `CHALLENGE_INVALID`; el procedimiento existente se ampliará con un parámetro de salida para distinguirlos sin una tabla o SP nuevo.
- La invitación se crea dentro de transacción exterior bajo `sp_getapplock` por aplicación/email; ACS se confirma antes del commit. El fallo de ACS revierte la invitación. Si el commit falla después de un envío aceptado, el código del correo puede resultar inválido; el retry emitirá otro código y el último correo será el válido.
