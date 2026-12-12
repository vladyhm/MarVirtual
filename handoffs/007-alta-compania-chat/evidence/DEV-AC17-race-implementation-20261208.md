# AC17: ejecutor de carrera y limpieza preparado

Última ejecución técnica acreditada: `2026-12-08T01:21:44.7649933-06:00` (America/Mexico_City), reporte run4. Responsable: Developer `developer_spec007_fixture`. No se ejecutó el wrapper contra DEV, no se leyó SECRET en estas pruebas y no se modificó producto, SQL/SP/esquema o autorización compartidos. La ejecución DEV queda pendiente del GO exclusivo de Coordinator y de la limpieza de PFAULT.

Corrección posterior de ancla: ver `DEV-AC17-protected-anchor-correction-20261208.md`. El wrapper ahora recibe ProtectedManifestPath y pasó seis comprobaciones focales adicionales sin SQL/API; core BE9F y sus 10/10 técnicos permanecen intactos. Se conserva la versión anterior de este informe en `DEV-AC17-race-implementation-before-anchor-20261208.md`.

## Entrega y evidencia

| Fuente | SHA-256 |
|---|---|
| `specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1` | `1EC4D3E60A0FE9A3EFCC169B88DA177E4EA17E1E35ABEC5A82E2A75192FDAF1E` |
| `specs/007-alta-compania-chat/tests/Spec007DevRace.Core.ps1` | `BE9F42B08C2D83D7F607F1D9069979662E62D491514FFB2B969B30FB6EC77DCF` |
| `specs/007-alta-compania-chat/tests/Test-Spec007DevRaceLocal.ps1` | `BF79C8D5B8FEA9F9D42D90FF3C0BF214E8110C36B1D79C80213250822B2D9F56` |
| `../API_dev/Mantarraya.Auth.Api.Tests/Spec007DevRaceHelperTests.cs` | `CC05589CFFD220FE02F65F309274B755D0D14D8BA02AFD6F9A402CCB3778608B` |
| `../API_dev/Mantarraya.Auth.Api.Tests/Program.cs`, entrada de pruebas optativa | `28A2141E4F35181BB5866165DE4E4F7DBF40247762F4C218B4051FC0A0BD8110` |

Copias congeladas y recibo de hashes en `DEV-race-helper-freeze-20261208/`. Solo se compiló el ejecutor de pruebas con `--no-restore --no-dependencies`: cero errores y diez advertencias heredadas. El ensamblado API consumido por el testhost tiene SHA `D8F23457B536AADAAB8DECF04D28B63C69A1FC5AE97E6D201FC2387321D1304E`, registrado por cada corrida. El SQL aplicado fue T006 real F906; no se sustituyó por lógica de negocio de prueba.

Resultado final: **10/10 comprobaciones técnicas PASS**, con API/controlador/repositorio reales sobre LocalDB propia. Cada corrida crea una base GUID con marcador, se ejecuta en loopback y se retira únicamente esa base tras comprobar su marcador. Un SELECT independiente desde master confirmó cero bases restantes para las cuatro corridas, por sus nombres exactos; no se enumeró ni borró por prefijo.

| Caso | Comprobación real |
|---|---|
| R001 | Dos rondas HTTP reales, código y nombre; dos clientes liberados por la misma barrera, una compañía por clave, 200 ganador/409 perdedor y otro campo conservado |
| R002 | Reset exacto: catálogo 5, CompanyApplications 10 y cero vistas/operaciones propias |
| R003 | Conserva dos conversaciones QA; el Reset compara también hashes de mensajes y contexto propios antes/después |
| R004 | Recupera recibo RESET_PENDING después de commit acreditado, sin volver a borrar datos |
| R005 | Operación no trackeada bloquea limpieza; conserva datos y objetos |
| R006 | FK ajena sobre compañía propia provoca rechazo y rollback atómico, incluidas las vistas/operaciones que se habían borrado dentro de la transacción |
| R007 | CompanyId alterado en el manifiesto se rechaza antes de borrar |
| R008 | Tras retirar exclusivamente los fallos inyectados en la base aislada, la limpieza válida vuelve al basal |
| R009 | Una vista nueva no trackeada bloquea recuperación de recibo y se conserva |
| R010 | Una FK de forma no soportada bloquea antes de DML, aunque esté vacía |

Se conservaron las corridas incrementales: run1 8/8; run2 9/9 al añadir guardas de historial/recuperación; run3 10/10 al añadir FK no soportada; run4 10/10 tras reforzar el estado conservador del recibo ante fallo de commit/archivo. No hubo FAIL técnico oculto. Reporte final `DEV-race-helper-local-20261208-run4-freeze.json`, SHA `FA9EFC10E134A1D3EF693D4F4A4BBA74BE9EA857606AC63E6D50FBBE2978135E`; resultados por caso en su carpeta `-artifacts/technical-results.json`. Los otros reportes y sus hashes están en el recibo de congelación.

El testhost utiliza JWT efímero de pruebas en memoria, entregado al driver por stdin privado, sin argumentos/logs/archivos de tokens. El mismo core realiza captura, confirmación y limpieza. No es prueba del login normal DEV, de las identidades reales QA, de Google o del navegador. El wrapper DEV mantiene el login normal autorizado y está pendiente de su ejecución por Tester.

## Comportamiento y guardas para DEV

El wrapper fija SQL `127.0.0.1,11433 / MarVirtualDb_Dev`, principal `marvirtual_dev` y proxy `http://localhost:4200`. No admite sobreescribir ambientes ni identidades. Reutiliza lector por encabezados exactos de A-CHAT y DB development; para Preflight/Verify/Reset solo lee userName QA, y para Run añade los campos de login requeridos. Contraseña, tokens y respuesta de login permanecen en memoria. Run hace login normal, verifica ID/app ELFARO, usa la sesión normal y logout en finally.

Antes de iniciar exige manifiesto principal007 RESET, identidad/app acordes, basal exacto de cinco compañías y diez asignaciones, contenido conocido de las cinco compañías y digest de CompanyApplications igual al anterior Load007. Revisa siete SET, versión T006, índices únicos habilitados, claves calculadas persistidas/indexables, FK vigentes y ausencia de triggers desconocidos en destinos. Exige **cero operaciones pendientes globales** y que la conversación protegida de root sea la más reciente del propietario; con dos conversaciones nuevas el límite de tres no la poda. Cualquier PFAULT vivo, dato ajeno o deriva bloquea el inicio.

Se crea un manifiesto de carrera nuevo y separado, con RunId propio, dos conversaciones, cuatro propuestas reservadas, nonce/request por propuesta y cada ID/revisión recuperados por identidad exacta. Se guardan nonce/request antes del BEGIN para que una respuesta perdida pueda recuperarse por SQL de lectura, sin buscar por prefijo. Solo se crean dos conversaciones; la segunda ronda usa las mismas. Después de cada carrera se cancela la propuesta perdedora mediante la API normal antes de preparar la siguiente ronda.

Las dos solicitudes de CONFIRM usan clientes HTTP separados liberados por una misma barrera. Esto acredita envío concurrente desde el ejecutor; no afirma instrumentación del instante físico de entrada de cada conexión SQL del servidor. Las respuestas requieren un ganador, un rechazo por campo y otro dato válido conservado. Las huellas de ocho tablas de acceso y de todo el catálogo excluyendo únicamente los IDs ganadores acreditados deben permanecer iguales. No hay asignaciones nuevas ni cuentas/roles/SP/esquema nuevos.

El manifiesto contiene IDs operativos privados necesarios para limpieza; **no volcarlo en chat ni logs**. La salida del wrapper solo presenta estado, rondas agregadas y rutas. No almacena credenciales o tokens. El Reset normal comprueba que conserva el historial; owned0 significa exclusivamente compañías/vistas/operaciones. `ManifestConversationCount` cuenta IDs del manifiesto y no es una lectura del historial; `HistoryPreservationChecked` solo es verdadero tras Reset normal correcto. Recuperación RESET_PENDING no acredita preservación del historial.

## Procedimiento después de revisión y GO

Usar una ruta nueva bajo evidence, con exclusividad y después de Reset/basal y PFAULT limpio. El switch confirma la ventana recibida; no concede permisos ni sustituye el GO de Coordinator.

```powershell
# Solo lectura; no abre una sesion API ni crea el manifiesto.
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1 -Mode Preflight -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-AC17-dev-<run>/manifest.json -ProtectedManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json
# Login normal y dos rondas; deja datos propios para conservar evidencia.
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1 -Mode Run -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-AC17-dev-<run>/manifest.json -ProtectedManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json -ExecutionWindowGranted
# Lectura/conciliacion de IDs recuperables, sin nuevas llamadas API.
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1 -Mode Verify -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-AC17-dev-<run>/manifest.json -ProtectedManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json
# Solo despues de conservar resultados y revisar el cleanup separado.
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1 -Mode Reset -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-AC17-dev-<run>/manifest.json -ProtectedManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json -ExecutionWindowGranted
```

Para retest independiente aislado, con reporte nuevo:

```powershell
dotnet D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/bin/Debug/net8.0/Mantarraya.Auth.Api.Tests.dll --spec007-dev-race-helper-local D:/Proyectos/API_dev <REPORTE_ABSOLUTO_NUEVO.json>
```

Revisar `DEV-AC17-cleanup-review-20261208.md` antes del primer uso. No ejecutar ni repetir Run en una ruta ya creada; ante error, conservar el manifiesto y usar Verify/Reset tras diagnóstico. Los errores se saneen a código, sin cuerpos o valores privados. El helper no modifica los reset de SPEC005/006 ni el manifiesto vivo de otro fixture.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar runner y cleanup | Coordinator / Tester | Código congelado y 10/10 técnico aislado | Revisar fuente, retest propio y aceptar handoff antes del uso DEV |
| Conceder ventana DEV | Coordinator | Requiere PFAULT limpio, basal5/10 y pending0 | Entregar exclusividad y GO concreto; no compartir credenciales |
| Ejecutar AC17 DEV | Tester | Solo tras revisión y GO | Registrar las dos rondas reales e invariantes sin mezclar evidencia EISO |
| Limpiar y comprobar basal | Ejecutor exclusivo asignado | Tras conservar resultado | Reset exacto; owned0 de compañías/vistas/ops, dos históricos retenidos |
