# T003 — Cuentas, fixture y guardas de SPEC 007

- **Productor/ejecución:** Developer, DEV-007-001, B-007-001/T003.
- **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00).
- **Autorización:** PO-007-DEV-011 y asignación de preparación; no incluye crear cuentas, roles o permisos para superar este bloqueo.
- **Resultado T003:** BLOCKED en acreditación de cuentas/canal. Manifiesto de preparación registrado; no hay Load/Verify/Reset ejecutables 007 todavía. No se ejecutó login, fixture, revocación o cambio de datos.
- **Historial:** primera versión preservada en `../snapshots/DEV-fixture-manifest-v001.md` antes de normalizar el nombre público del responsable; sin cambios de resultado.

## Comprobación del canal privado

`.secrets/Credenciales.env` es legible y está excluido por Git. Contiene una vinculación de login de aplicación y la vinculación SQL utilizada para preflight. No contiene aliases explícitos A-CHAT/A-SIN-CHAT ni se acreditó que su login de aplicación sea sintético. Tampoco se encontraron variables de proceso con los bindings explícitos examinados para esos aliases. La clasificación por un nombre aparente no prueba identidad/permiso; no se sustituyó esa acreditación mediante login de la cuenta existente.

No se registraron nombres de usuario, contraseñas, tokens o valores del archivo. No se utilizó la credencial de aplicación para simular dos identidades, ni sesión/equipo del PO. El canal privado existe como fuente local; **falta vincular y entregar las dos cuentas sintéticas de prueba**.

| Alias requerido | Acreditación disponible | Falta / acción concreta |
|---|---|---|
| A-CHAT | Requisito aprobado: autenticación y acceso actual al CHAT; permite alta bajo Q-001 | Vinculación privada a una cuenta sintética existente autorizada, mecanismo de login utilizable y evidencia de su estado actual |
| A-SIN-CHAT | Requisito aprobado: autenticación válida, sin acceso al CHAT | Vinculación privada a otra cuenta sintética existente autorizada y evidencia de denegación de chat |
| Revocación/restauración y otra persona | Casos requeridos por matriz; no ejecutados | Procedimiento reversible y autorizado sobre cuentas sintéticas propias, sin modificar usuarios/permisos reales ni inventar un rol de solo consulta |

Coordinator ya recibió el bloqueo en el chat. PO debe indicar/provisionar el canal de las cuentas existentes; no enviar credenciales por chat o evidencia. Después Developer comprobará su uso de manera aislada y Tester hará su propio acuse en T032. La evidencia actual no acredita accesos funcionales.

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
| Habilitar vinculación privada A-CHAT/A-SIN-CHAT | PO (Vladimir) | BLOCKED; faltan cuentas sintéticas utilizables y acreditación del estado del chat | Indicar/provisionar por SECRET o canal privado las dos cuentas existentes autorizadas; sin publicar valores |
| Verificar cuentas y herramientas desde entorno aislado | Developer | Pendiente del canal; ninguna identidad simulada acredita E-DEV | Comprobar ambas cuentas, actualizar este manifiesto con snapshot y preparar fixture propio |
