# T003 — Cuentas, fixture y guardas de SPEC 007

- **Productor/ejecución:** Developer, DEV-007-001; actualización DEV-007-003, B-007-001/T003.
- **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00).
- **Autorización:** PO-007-DEV-011 y asignación de preparación; no incluye crear cuentas, roles o permisos para superar este bloqueo.
- **Resultado T003 vigente:** cuentas privadas localizadas por encabezados exactos; BLOCKED en autenticación Google normal y acreditación de permiso efectivo DEV. No hay Load/Verify/Reset ejecutables 007 todavía. Developer no ejecutó login, fixture, revocación o cambio de datos; falta el intento/acuse propio de Tester.
- **Historial:** primera versión preservada en `../snapshots/DEV-fixture-manifest-v001.md`; versión anterior a localizar los encabezados en `../snapshots/DEV-fixture-manifest-v002.md`. No se borra el bloqueo previo ni se presenta como un login realizado.

## Comprobación del canal privado

**Actualización 2026-12-07T17:05:19-06:00, America/Mexico_City:** el PO indicó, mediante Coordinator, los dos encabezados exactos del lector autorizado. Ambos se encontraron **una sola vez** en `.secrets/Credenciales.env`; cada bloque contiene campos de identidad, password y applicationCode. No se imprimieron ni copiaron sus valores. La fuente sigue excluida de Git.

El lector inicial examinaba asignaciones genéricas y no seleccionaba estos bloques QA por encabezado: aquella búsqueda no acreditaba una ausencia general de credenciales. Se corrige ese límite de lectura; no se atribuye un cambio al archivo privado sin evidencia. La designación sintética y la vinculación de aliases proceden ahora de la instrucción expresa del PO; el permiso efectivo todavía exige comprobación de DEV.

No se registraron nombres de usuario, contraseñas, tokens o valores del archivo. No se utilizó una cuenta para simular dos identidades, ni sesión/equipo del PO. **La vinculación privada está localizada; faltan autenticación normal y comprobación de autorización actual**, sin crear usuarios, roles o permisos.

| Alias requerido | Acreditación disponible | Falta / acción concreta |
|---|---|---|
| A-CHAT | Encabezado exacto `# Usuario ADMIN portal FARO (QA)`; identidad/password/applicationCode presentes, sin exponer valores | Intento Google normal y evidencia de autenticación/acceso efectivo al CHAT; el alias esperado no es PASS de servidor |
| A-SIN-CHAT | Encabezado exacto `# Usuario SIN ACCEOS portal FARO (QA)` — ortografía indicada por PO; identidad/password/applicationCode presentes | Intento Google normal, autenticación válida y evidencia de denegación del CHAT |
| Revocación/restauración y otra persona | Casos requeridos por matriz; no ejecutados | Procedimiento reversible y autorizado sobre cuentas sintéticas propias, sin modificar usuarios/permisos reales ni inventar un rol de solo consulta |

Coordinator recibió el hallazgo y los encabezados, sin valores. Tester debe usar @Browser y su entorno de prueba para documentar primero Google normal con esas dos identidades, sin sesión del PO. Esta preparación no acredita T032 ni accesos funcionales todavía.

## Mecanismo normal y condición para cualquier contingencia

Lectura de fuentes existentes, sin cambios:

- `MarVirtualWeb/src/app/features/login/pages/login-page.html:26–32`: acceso por botón Google; no formulario de password de Faro habilitado por esta tarea.
- `MarVirtualWeb/src/app/core/auth/auth-session.service.ts:40,51–67`: challenge `/auth/login/google/challenge` y cierre de login `/auth/login/google`, bajo apiBaseUrl, mediante credencial de Google y código de aplicación. No se extrajo ni generó una credencial de Google.
- `MarVirtualWeb/src/app/features/login/pages/login-page.ts:47–68`: completa la sesión y navega al acceso administrativo o conserva el error de autorización. Leer ese código no demuestra que la identidad QA ya autenticó.

**Intento Google:** pendiente de evidencia propia de Tester; Developer no lo sustituye por password-login, token sintético, cookie del PO o llamada directa a otro mecanismo. No se afirma que Google esté bloqueado mientras Tester no lo acredite.

Solo después de un bloqueo de Google documentado por Tester se preparará un plan concreto de acceso temporal restringido a estas dos identidades, DEV-QA, deshabilitado por defecto y conservando la autorización de API; no se implementará un fallback ni se cambiará Google por anticipado. Su eliminación/deshabilitación al terminar es condición de esa contingencia. No hay fallback creado o habilitado en esta ejecución.

## Herramientas aisladas y manifiesto de datos

Node, .NET, sqlcmd, SSH y tar están disponibles. Existen harness `spec005`/`spec006` como patrones; no existe aún ejecutor/harness007. El baseline está en [DEV-source-manifest.md](DEV-source-manifest.md); no se modificará el fixture006 compartido. La capa UI aislada puede usar dobles solo del ejecutor conforme a E-UI, sin presentarlos como cuenta E-DEV real.

| Dato de la matriz | Preparación y guarda requeridas para T009/T025 | Estado real |
|---|---|---|
| F-NUEVA | RunId único y manifiesto; código/nombre sintéticos reservados, ausencia verificada antes de insertar; 50/100 UTF-16 | No reservados ni insertados en DEV |
| F-DUP-C/F-DUP-N activos/inactivos | Una fila legal por objetivo y estado; el intento de alta repite el campo. Nunca sembrar dos filas que violen una clave | Fixture pendiente |
| F-LIMITES | Valores propios 49/50/51 y 99/100/101 UTF-16, U+0020 y Unicode; sin truncar ni tocar filas ajenas | Preparación pendiente |
| F-006 | Referencias sintéticas propias de seis entidades, identidades de cuentas ya autorizadas | Dependiente del canal; no copiar usuarios reales ni modificar fixture006 |
| F-FAULT/CONCURRENT | Dos conexiones y barrera; fallo precommit solo E-ISO y supresión de respuesta postcommit en ejecutor | T023 pendiente; no flags de fallo en producto |

Contrato del futuro manifiesto de ejecución: RunId, destino/principal verificados, lista exacta de IDs/Code/Name sintéticos, fila/estado esperado, huellas de controles y dependencias, productor, candidata y tiempos. Guardas: abortar ante colisión o identidad no propia, sin adoptar por coincidencia de prefijo. Reset solo por IDs del manifiesto y comprobación completa de pertenencia/estado/dependencias; si hay dependencias ajenas, BLOCKED, sin cascada o borrado amplio. El verificador comparará controles por identidad/contenido, no solo conteos, y CompanyApplications=0 para la compañía creada. Este contrato de preparación no acredita scripts o ejecuciones todavía inexistentes.

No se declara un RunId cargado ni una base de pruebas creada. T009/T025 deben convertirlo en recursos reales Load/Verify/Reset y demostrar sus guardas; T003 no los presenta como ejecutados.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Intentar Google normal con ambas identidades QA | Tester | Credenciales localizadas por encabezados; autenticación/permiso DEV pendientes | Usar @Browser y registrar intento/resultado saneado, sin sesión del PO |
| Actualizar acreditación y preparar fixture propio | Developer | Pendiente del resultado Google; no fallback habilitado | Incorporar evidencia real y, solo ante bloqueo acreditado, preparar el plan temporal restringido solicitado |
