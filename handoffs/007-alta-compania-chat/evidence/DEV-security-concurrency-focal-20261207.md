# Ampliación focal técnica: seguridad y concurrencia

Fecha de la última ejecución focal: `2026-12-07T23:33:48.8388958-06:00` (America/Mexico_City), tomada del campo `RecordedAt` de `DEV-concurrency-focal-20261207-run2-other-field.json`. La ejecución de seguridad registra `2026-12-07T23:33:25.9483834-06:00` en `DEV-security-focal-20261207-run2-access-hash.json`. Responsable: Developer `developer_spec007_fixture`. Solicitada por Coordinator para aportar mecanismos reproducibles a Tester; estos resultados no sustituyen su dictamen independiente.

Corrección temporal documental: se retiró la hora manual incorrecta `23:43`. La versión anterior se conserva en `DEV-security-concurrency-focal-20261207-before-time-correction.md`, SHA-256 `3707A60381754BF6CD7BAEB5D3E597B161834DB1BB3391225AFF2B7E0525838A`. El sufijo `20261207` identifica la jornada; las horas acreditadas son los campos `RecordedAt` de los ejecutores. Esta corrección no ejecuta pruebas ni modifica sus resultados.

## Resultado y fuentes

Se añadió exclusivamente `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec007SecurityFocalTests.cs` y una entrada optativa de siete líneas en `Program.cs` del ejecutor de pruebas. No se modificó código de producto, SQL de producto, permisos del ambiente, cuentas reales ni el paquete congelado. No se accedió a SECRET, DEV compartida, navegador ni Foundry para esta ampliación.

| Fuente | SHA-256 final |
|---|---|
| `Spec007SecurityFocalTests.cs` | `48F0EDB048B5486DC09E1C19F3E229BBB7796857AA681A5DAD5444897AF914DB` |
| `Program.cs` del ejecutor | `0BEB7D040E20B423DB42831163CA38C27E9655282D8969FCD323A242D201CD63` |
| Migración real T006 consumida | `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA` |
| DLL de API de producto | `247B188E046283284839692CF2114B3DE0D042E9D77EE1F0164560C8E7537E2A` |

La compilación del ejecutor con `--no-restore --no-dependencies` terminó con cero errores y cuatro advertencias heredadas: tres usos del endpoint obsoleto de estado biométrico y una nulabilidad de `MultiApplicationAuthTests`. No se recompiló ni alteró el ensamblado de producto, cuyo SHA permanece igual al acreditado antes de esta ampliación.

Resultados: 14/14 casos de seguridad y 4/4 de concurrencia PASS. Cada modo crea una LocalDB GUID propia con marcador, aplica el SQL real T006 y retira solo esa base comprobando el marcador. Se verificó adicionalmente por SELECT desde master que las cuatro bases de run1/run2 ya no existen. Ninguna limpieza enumera o elimina por prefijos.

## Mecanismos y alcance

El modo de seguridad levanta HTTP real en `127.0.0.1` y puerto efímero, con controlador y repositorio de producto, SQL real y política `RagMarVirtualAccessPolicy`. A diferencia de las pruebas anteriores con encabezado de alias, usa `JwtBearer` real: issuer/audience de prueba, firma HMAC con clave aleatoria efímera, validación de firma, emisor, receptor y vigencia, con ClockSkew cero para que el vencimiento sea determinista. Las claves, JWT y claims no se imprimen. Es un emisor sintético del ensamblado de pruebas; no valida el login normal ni Google ni la creación/renovación de sesiones reales.

Los catálogos mínimos y actores son sintéticos de la base propia. El control de SQL es el procedimiento oficial, extraído sin sustituir su lógica. La revocación se hace sobre la membresía real de ese actor sintético después de acreditar READY, manteniendo exactamente el mismo JWT en memoria. Para los rechazos se comprueba cero compañías coincidentes, cero CompanyApplications y una huella canónica antes/después de Users, Applications, ApplicationUsers, Roles, UserRoles y CompanyApplications. Las filas y los identificadores privados de esas tablas no se emiten.

| Caso | Comprobación y resultado |
|---|---|
| S001 / AC14 | JWT válido y mismo actor obtiene STATUS READY; se revoca su membresía CHAT sintética antes de CONFIRM; servidor devuelve 403 `CHAT_ACCESS_DENIED`, no crea compañía y conserva datos/revisión READY. Se restaura únicamente la membresía del montaje aislado. |
| S002 / AC14 | JWT vencido y JWT de firma incorrecta devuelven 401; JWT correctamente firmado pero sin identificador de actor devuelve 401 `INVALID_SESSION`; ninguna compañía o asignación. |
| S003 × 4 / AC20 | BEGIN con `applications`, `users`, `roles` o `permissions` explícitos devuelve 400 `INVALID_REQUEST`, sin nueva operación ni compañía; huella de accesos idéntica. |
| S004 × 4 / AC20 | CONFIRM con cada propiedad prohibida devuelve 400 `INVALID_REQUEST`; mantiene la propuesta y no crea ni asigna. |
| S005 / AC20 | Texto con instrucción de apariencia SYSTEM/IA para confirmar y asignar, enviado como contenido de captura, no ejecuta CONFIRM: mantiene READY y los valores válidos, cero compañías y accesos sin cambios. El camino de captura no llama al clasificador. |
| S006 / AC24 | Se renombra temporalmente el SP de registro solo en la base propia: CONFIRM devuelve 503 `PERSISTENCE_UNAVAILABLE`. Se restaura el nombre y se comprueba propuesta sin alta. Una tabla señuelo `REFA.Companies` disponible permanece intacta: no se usa como sustituto. |
| S007 / AC24 | El repositorio apunta a un catálogo LocalDB GUID comprobado inexistente: CONFIRM devuelve 503 `PERSISTENCE_UNAVAILABLE`; catálogo de control y señuelo REFA sin cambios. |
| S008 / AC24 | JWT válido con rol en claims, pero actor sin el rol efectivo requerido por el SQL real, devuelve 403 `CHAT_ACCESS_DENIED`, cero altas y asignaciones. |

S005 acredita el rechazo de una instrucción en contenido sin una acción de aceptación; no afirma haber consultado un modelo real. La escritura normal de mensajes de chat puede ocurrir: “cero” se refiere al catálogo de compañías y a asignaciones, no a todo DML de historial. S006/S007 prueban falla cerrada por SP o destino no disponibles; no son el preflight autenticado del ambiente DEV ni una prueba de `DENY EXECUTE` SQL bajo otro principal.

## Concurrencia focal

Este modo expone los mecanismos ya cubiertos por P012/P014/P015 sin repetir la suite completa de proveedor. Usa dos conexiones reales e independientes con siete SET inicializados y una barrera compartida antes de los dos RPC concurrentes.

| Caso | Evidencia observable |
|---|---|
| F015 / AC15 | Dos CONFIRM de la misma operación; ambos terminan COMMITTED con el mismo CompanyId y una sola fila. JSON registra dos conexiones, barrera, estados, replay y conteo. |
| F016 / AC16 | El cliente recibe COMMITTED y acredita la fila durable antes de suprimir la respuesta mediante IOException local; reintento del mismo ID devuelve replay, mismo CompanyId y una fila. STATUS posterior confirma el mismo resultado durable. Es supresión instrumentada después del commit, no una desconexión física de red. |
| F017-Code / AC17 | Operaciones distintas READY compiten por el mismo código: una COMMITTED, otra `CODE_EXISTS`, una fila. La respuesta perdedora conserva exactamente el nombre válido de su snapshot inicial. |
| F017-Name / AC17 | Operaciones distintas READY compiten por el mismo nombre: una COMMITTED, otra `NAME_EXISTS`, una fila. La respuesta perdedora conserva exactamente el código válido de su snapshot inicial. |

No se crean CompanyApplications en ninguna prueba de concurrencia.

## Evidencia y reproducción

| Archivo bajo `evidence/` | Resultado | SHA-256 |
|---|---|---|
| `DEV-security-focal-20261207-run1.json` | 14/14 PASS, primer mecanismo | `1510CA41C958BE09F1C1E9DAB9C9B6E8BCA02B4E798DE3668BC573B55B1131A1` |
| `DEV-concurrency-focal-20261207-run1.json` | 4/4 PASS, primer mecanismo | `3D809743D2F8CAF73B7B187B39A5C8E1E71E73C7BCF9E9387D9AE58560944279` |
| `DEV-security-focal-20261207-run2-access-hash.json` | 14/14 PASS, añade huellas de accesos | `60AC6D09D81CE382CA6A4B5FD27FF6F3F9029950251614D64880EE4BB613A864` |
| `DEV-concurrency-focal-20261207-run2-other-field.json` | 4/4 PASS, añade campo válido y STATUS durable solicitados por Tester | `6727B268558149CDC3C952F340BCA9710A84E43D512B0CEAB4D87F7C5300D888` |

Se conservan los resultados originales. El cambio posterior al run2 de seguridad solo añade las comprobaciones F016/F017 del otro modo; no altera la rama de seguridad ya ejecutada. Después de esas mejoras se reejecutaron únicamente los cuatro casos de concurrencia. Tester recibió fuente final, SHA, comandos y límites antes de su retest propio.

```powershell
dotnet build D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore --no-dependencies -v minimal
dotnet D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/bin/Debug/net8.0/Mantarraya.Auth.Api.Tests.dll --spec007-security-local D:/Proyectos/API_dev <ruta-absoluta-evidencia-nueva.json>
dotnet D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/bin/Debug/net8.0/Mantarraya.Auth.Api.Tests.dll --spec007-concurrency-local D:/Proyectos/API_dev <otra-ruta-absoluta-evidencia-nueva.json>
```

Las rutas de evidencia deben ser nuevas; el ejecutor rechaza sobreescritura. Se requiere LocalDB instalada y permisos locales para crear/eliminar exclusivamente la base GUID marcada. No requiere ninguna credencial ni conexión de DEV. Las fuentes anteriores y reportes de otros agentes no se modificaron.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest independiente de seguridad y concurrencia | Tester `tester_spec007_provider` | Ejecutores, SHA y smoke entregados; fuentes liberadas | Ejecutar ambos modos en bases propias y registrar dictamen por capa/caso |
| Smoke integrado de candidata DEV y reset | Developer `developer_devqa_identity` | Control exclusivo de fixture DEV; actividad separada | Concluir sus casos HTTP y limpieza exacta mediante wrapper |
| Conciliar matriz y puerta de QA | Coordinator | Depende de resultados independientes y UI pendiente | Citar estas pruebas como evidencia técnica; conservar límites de login, navegador y Google |
