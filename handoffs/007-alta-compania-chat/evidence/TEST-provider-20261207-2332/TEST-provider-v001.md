# Reporte Tester independiente — proveedor SPEC007, E-ISO

- **SPEC / bloque / ejecución:** 007, componentes B002/B004; TEST-007-PROVIDER-001.
- **Nivel y productor:** L3; Tester `tester_spec007_provider`, en el mismo chat de Tribu07.
- **Fecha/zona:** 2026-12-07T23:28-06:00, America/Mexico_City. Los timestamps originales de cada ejecución están en JSON. El sufijo `2332` de la carpeta es identificador de archivo, no timestamp efectivo.
- **Asignación y autoridad:** Coordinator asignó explícitamente QA focalizada no WEB del proveedor entregado, con HMS SDD-007-058, SPEC/Plan/Tasks aprobados y destino E-ISO. Se recibió instrucción de no activar SECRET ni DEV compartido en esta asignación. No se usaron navegador, cuentas reales, credenciales, Google ni SQL DEV.
- **Documentos revisados:** `../CURRENT_TASK.md`, `../DEV_REPORT.md`, `DEV-B002-provider-tests-20261207.md`, `DEV-B002-chat-contract-tests-20261207.md`, `DEV-B002-rollback-ownership-tests-20261207.md`; SPEC, matriz `../../../specs/007-alta-compania-chat/tests/test-plan.md`, guías raíz/roles/Constitution/Workflow/SDD_BLOCKS y skill faro-tester.
- **Git propio:** plataforma `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; cambios previos conservados. API Git `NO_DISPONIBLE` (no repositorio). Selector007 y ausencia de variables SPECIFY_* comprobados.
- **Versión realmente ejercitada:** ensamblado API local SHA `247B188E046283284839692CF2114B3DE0D042E9D77EE1F0164560C8E7537E2A`; SQL001 SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. El tar DEV751 y la imagen activa son referencias del handoff de Development, **no se verificaron ni ejercitaron remotamente por Tester en esta ejecución**. No se probó Angular.

## Acuse de preflight focal, separado del resultado

**LISTO_PARA_IN_QA focal E-ISO**, 2026-12-07T23:27:12-06:00. Evidencia propia `TEST-provider-20261207-2332/preflight.json`.

Se verificó con `sqlcmd -E` que la instancia es `(localdb)\MSSQLLocalDB`, `IsLocalDB=1`, versión17.0.1155.3, base inicial master; SDK .NET11.0.100. El ejecutor inspeccionado acepta únicamente master o `FaroSpec007_<GUID32>`, crea su propia base y marca un RunId; antes de retirarla comprueba ese marcador. Usa pooling deshabilitado y SET7 en las conexiones. Los hosts HTTP escuchan solo `127.0.0.1:0` y usan la policy real, repositorio real y SP real; la autenticación sintética reside exclusivamente en el ensamblado de pruebas. No carga configuración ni secretos del producto. Reset y guardas se revisaron antes de ejecutar. Las referencias visuales y login real no aplican a esta capa: su QA WEB sigue pendiente.

Los JSON originales del instrumento tienen `Producer: Developer` **hardcodeado en su fuente**. Se conservan sin reescribirlos. Los archivos `*.execution.json`, este reporte y el preflight identifican la ejecución nueva efectuada por Tester; no se está reutilizando la salida anterior de Development como comprobación propia.

## Ejecución propia y resultados

Desde la raíz del proyecto, se ejecutaron estos modos existentes una vez cada uno, con rutas nuevas. No se modificaron pruebas ni código del producto:

```powershell
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-final-local ../API_dev handoffs/007-alta-compania-chat/evidence/TEST-provider-20261207-2332/final-http-race.json
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-ownership-rollback-local ../API_dev handoffs/007-alta-compania-chat/evidence/TEST-provider-20261207-2332/ownership-rollback.json
```

Ambos procesos terminaron con código0. Se eligieron los modos focales por riesgo de autorización, propiedad y atomicidad; no se repitieron las suites compartidas155 ni Angular56. El primero ejecutó instalación P001, contrato P022 con15 solicitudes y carrera P023. El segundo ejecutó instalación P001, rollback P025 con2 escenarios y propiedad P026 con5 solicitudes. No sumar esos contadores como criterios AC completos.

| Comprobación propia | Resultado de capa | Evidencia observada |
|---|---|---|
| H001/H002/H003: sesión ausente, policy sinCHAT y assertion SQL sinCHAT | PASS E-ISO | HTTP401/403/403; el último `CHAT_ACCESS_DENIED`. Ninguna compañía para la propuesta controlada. |
| H004/H005: campos extra y revisión incorrecta | PASS E-ISO | HTTP400 `INVALID_REQUEST` por extras Code/isActive; HTTP409 `SUMMARY_STALE`. |
| H006/H006S/H006R: propuesta caducada | PASS E-ISO | Confirm409 `VIEW_EXPIRED`, STATUS200 con EXPIRED/UTC y Reject409; sin falso éxito. |
| H007/H008/H009: aceptar, reintentar, rechazar tras commit | PASS E-ISO | Confirm200 COMMITTED, replay200, Reject409 `ALREADY_COMMITTED`; exactamente una compañía y cero CompanyApplications. |
| H010/H011: colisiones concurrentes de código/nombre al confirmar | PASS E-ISO | Ambos409, `CODE_EXISTS`/`NAME_EXISTS`; snapshot conserva el otro dato válido. |
| H012: fallo al guardar historial después del commit | PASS E-ISO | Respuesta200 COMMITTED y una compañía durable. No oculta el guardado real. |
| H013: fallo posterior al INSERT y anterior al commit | PASS E-ISO | Trigger exclusivo del fixture aislado causa503 `PERSISTENCE_UNAVAILABLE`; compañía0 y operación continúa READY. No hubo escritura parcial ni éxito. |
| P023: CONFIRM y REJECT simultáneos en dos conexiones | PASS E-ISO | Resultado terminal observado COMMITTED y una fila; conteo coincide con el estado real. |
| O001 control de otro actor autorizado | PASS E-ISO | STATUS200 de su propuesta propia. |
| O002/O003/O004: abrir vista, leer y confirmar propuesta ajena | PASS E-ISO | HTTP404 `OPERATION_NOT_FOUND`, sin snapshot. Original READY, datos/revisión/vista intactos; compañía0. |
| O005: nonce de conversación A en conversación B del mismo propietario | PASS E-ISO | HTTP404 sin snapshot; confirma que se liga a la conversación, no solo al actor. |
| Rollback sin operaciones | PASS E-ISO | Preserva compañía de control, defaults3, UQ original y objetos del chat; retira solo objetos007 esperados. |
| Rollback con COMMITTED | PASS E-ISO | SQL51801, transacciones abiertas0; resultado y filas preservados. No se ejecutó rollback en DEV. |

## Cobertura de los casos asignados y límites

| Caso matriz | Dictamen de esta ejecución | Falta para el caso completo |
|---|---|---|
| AC14 | PARTIAL; denegación y caducidad PASS en servidor E-ISO | Revocación del permiso del propietario después del resumen no está en los modos focales ejecutados; sesión/UX Angular y DEV sin comprobar. |
| AC18 | PASS en subcapa HTTP/SQL E-ISO; caso integral PARTIAL | La atomicidad y respuesta sin éxito están comprobadas; feedback Angular y ausencia de detalles sensibles en UI todavía requieren IAB. |
| AC19 | PARTIAL; ajenidad y nonce entre conversaciones PASS | Historial/recarga, cancelación y confirmaciones antiguas desde Angular/DEV no ejecutados aquí. |
| AC20 | PARTIAL; extras rechazados y acciones tipadas sin clasificador | H004 usó extras Code/isActive, no payload explícito de asignaciones. No se ejecutó instrucción de modelo sin aceptación ni recorrido Angular/DEV. La clase NoClassifier falla si se invoca durante estas acciones, por lo que aquí el modelo no intervino. |
| AC23 | PASS servidor E-ISO, caso integral PARTIAL | Carrera real y rechazo posterior a COMMITTED comprobados; falta representación y resultado en Angular/DEV. |
| AC24 | BLOCKED para destino/contrato no acreditado; denegación de permiso PASS parcial | Los modos elegidos no simulan destino/versión de catálogo no acreditado. Requiere ejecutor focal autorizado; no se modificó configuración ni se intentó fallback en DEV. |

No hay defecto nuevo reproducido en las subcapas ejercitadas. No se declara PASS de ninguno de los seis criterios integrales que exige además Angular/DEV. El smoke integrado en curso de Developer y las observaciones UI previas del runtime raíz no se atribuyen a esta ejecución. Google, identidades QA reales, producción y migración compartida no fueron alcanzados.

## Limpieza y evidencia propia

El instrumento retiró sus tres bases exactas después de validar marcadores. Tester realizó **otra lectura independiente** de `sys.databases` en LocalDB master por cada nombre:0 remanentes en las tres. Sin borrar por prefijo ni tocar ninguna otra base. Ambos procesos terminaron y el código inspeccionado hace `await app.StopAsync()` y dispose; no hay puertos guardados por el instrumento para una medición socket independiente, por lo que no se afirma haberla hecho.

`source-postcheck.json` confirma que los ocho archivos fuente revisados conservan sus SHA al terminar. No se editaron TEST_REPORT consolidado, DEV_REPORT, SDD, implementación ni SQL. El índice de esta carpeta conserva SHA de todas las evidencias propias.

| Evidencia relativa a esta carpeta | SHA-256 |
|---|---|
| `TEST-provider-20261207-2332/final-http-race.json` | `E0A415DEFE6674C3396554E7AAB7DE8656744B0D934FF1CADB6C70D4B1245713` |
| `TEST-provider-20261207-2332/ownership-rollback.json` | `418F7662EBD2F68EECDACF5454DC2C9A1DB287579AFEB72395ACFE5301A21830` |
| `TEST-provider-20261207-2332/cleanup-verification.json` | `970BC2C9462291ACDBDA9CE9031F324D52AC45BE2E1F9D9796A1A496D27CBBF1` |

## Handoff a Coordinator

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar evidencia E-ISO independiente | Coordinator | Entregada; todos los subcasos ejecutados PASS, casos integrales PARTIAL/BLOCKED | Enlazar este reporte y sus límites sin promover Developer ni capa E-ISO a QA WEB |
| Preparar faltantes focales AC14/20/24 | Developer | Falta ejecutor focal de revocación propia, payload de asignaciones/modelo y destino no acreditado | Entregar mecanismo seguro y smoke en E-ISO dentro del alcance, evitando repetir suites completas |
| Completar recorrido Angular y DEV | Tester | Pendiente de handoff/smoke integrado y control IAB | Usar el navegador del mismo chat y cuentas aprobadas; registrar autenticación, autorización y guardado por separado |
