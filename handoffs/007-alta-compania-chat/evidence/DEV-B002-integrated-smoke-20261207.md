# SPEC007 — smoke integrado Developer por proxy

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Rol:** Developer. **Nivel:** L3. **Resultado:** PASS focal API/proveedor en DEV; **PARTIAL** de integración total y QA WEB. El ejercicio no es dictamen Tester.

Resumen JSON saneado: `DEV-B002-integrated-smoke-20261207.json`, SHA-256 `F174F7F280CA57EF3F4EB8DA16B9E5C046CE7CC7F128F986EDF40E3FC8B58A39`.

## Artefactos y destino

- API candidata activa: `mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294`; paquete SHA-256 `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`.
- SQL `001_CompanyRegistration.sql` SHA-256 `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA` aplicado según T010, destino `127.0.0.1,11433 / MarVirtualDb_Dev`.
- Todas las solicitudes funcionales usaron `http://localhost:4200/api`; autenticación normal `POST /Auth/login`, sin navegador alterno ni llamada directa a la API remota fuera del proxy.
- A-CHAT se localizó solo por encabezado `# Usuario ADMIN portal FARO (QA)`. `applicationCode` se comparó en memoria con `ELFARO`; no se imprimieron credenciales, tokens ni correo.
- Conversación propia del smoke: `fa7b433e-f36b-1410-89c5-007abd9c3a9b`. Los ViewId/OperationId están registrados en el manifiesto de fixture bajo esta misma carpeta de evidencia; son identificadores de prueba, no credenciales.

## Casos ejecutados contra API y SP activos

| Escenario | Resultado observado |
|---|---|
| Login normal A-CHAT | HTTP 200; application code ELFARO coincidió. |
| Iniciar flujo desde el comando de chat | HTTP 200 `CAPTURING`, revisión 1. En esa respuesta el header real `X-Faro-Agent-Calls` tuvo valor `0`; no se extrapola esta lectura a headers no capturados en cada request. |
| Omitir Nombre conservando Código válido | HTTP 422, error `FIELD_REQUIRED`; el snapshot conservó Código y Nombre quedó pendiente. |
| Código duplicado | HTTP 409 `CODE_EXISTS`; rechazó el Código repetido y conservó el Nombre válido. |
| Nombre duplicado | HTTP 409 `NAME_EXISTS`; rechazó el Nombre repetido y conservó el Código válido. |
| Resumen válido y edición | HTTP 200 `READY` con los dos campos exactos. La edición produjo revisión nueva; confirmar la revisión anterior devolvió HTTP 409 `SUMMARY_STALE`. |
| Rechazar | HTTP 200; la consulta de status devolvió `CANCELLED`. Verify del fixture esperaba cero altas y pasó. |
| Confirmar otra propuesta válida | HTTP 200 `COMMITTED`, Código/Nombre coinciden y el mensaje indica que no se asignaron aplicaciones/accesos. |
| Reintentar confirmar la misma operación | HTTP 200, `COMMITTED`, `replayed=true`; el verificador contó una sola fila sintética. |
| Consultar status confirmado | HTTP 200 `COMMITTED` con resultado vigente. |
| Rechazar después del commit | HTTP 409; la API devolvió `ALREADY_COMMITTED`. No se convirtió en cancelación. |
| A-SIN-CHAT, prueba negativa directa sin botón | Login normal HTTP 200 y `POST /company-registration/v1/view` sin UI HTTP 403. Esto es evidencia Developer del control API, no PASS Tester ni validación WEB. |

La validación del flujo reutilizó fixture T009/Verify con guard de propietario exacto. `ExpectedNewCompanyCount=0` pasó tras rechazo; `ExpectedNewCompanyCount=1` pasó tras confirmar, replay, rechazo postcommit y el intento directo A-SIN-CHAT. La asociación `CompanyApplications` permaneció sin cambios.

## Reset y comprobación del estado compartido

`Invoke-Spec007DevFixture.ps1 -Mode Reset` terminó `PASS`, manifiesto `RESET`. El wrapper no permite `Verify` después de `RESET` (`SPEC007_MANIFEST_ALREADY_RESET`); se hizo una consulta SQL independiente, de solo lectura, parametrizada y con el encabezado `#DB development` en memoria. El destino guardó coincidencia exacta. Resultado: GeneralCompanies `5`, CompanyApplications `10`, filas del prefijo del RunId `0`, fila del ID sintético confirmado `0`, asignaciones a ese ID `0`, vistas trackeadas `0`, operaciones trackeadas `0`. El catálogo y asignaciones quedaron en su baseline.

El reset T009 elimina las semillas y capacidades del flujo propias; no elimina la conversación ni mensajes de historial de chat. La conversación restante contiene solo el diálogo sintético de esta prueba.

Tras las pruebas se ejecutó el logout normal para el login final de cada identidad: A-CHAT login/logout `200/200`, A-SIN-CHAT `200/200`. Los refresh tokens de logins anteriores no fueron conservados; no se hizo DML manual ni se afirmó su revocación total. Esos tokens siguen el ciclo normal configurado por el servidor. El helper negativo de abajo usa `try/finally` y conserva el refresh token únicamente en memoria hasta su logout.

## Límite del resultado y próximo paso

Este smoke demuestra la ruta del proxy HTTP, política servidor, SP real, estados/idempotencia y verificación de datos DEV. No prueba el render Angular ni la interacción visual del usuario. T018/T022/T026/T031 permanecen **PARTIAL** hasta que QA independiente ejecute los escenarios web en @Browser. El mensaje `X-Faro-Agent-Calls=0` se observó solo en la respuesta BEGIN; la ruta determinista antes del clasificador también se acredita por fuente, pero no se reporta un contador por cada captura.

Se preparó un helper reproducible para que Tester pueda verificar el camino negativo de A-SIN-CHAT sin dar de alta compañías: `specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1`. Aún no se ejecutó. El parser PowerShell tuvo 0 errores; SHA-256 `4A4CB47CC12822C07A93ABA3C07569E686493E1083AEABAD60A0E42295F3080F`. Guardará un JSON nuevo bajo `handoffs/007-alta-compania-chat/evidence` y su logout está protegido por `finally`. Ejemplo de invocación sin credenciales:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1 -Producer Tester -OutputPath handoffs/007-alta-compania-chat/evidence/TESTER-A-SIN-api-negative-<fecha-hora>.json
```

El helper verifica login normal, `my-screens=0`, `conversations/list=403`, vista directa autenticada `403`, vista sin sesión `401`, logout `200` y conteos de catálogo/asignaciones iguales. Es prueba de API por proxy, no reemplaza el QA WEB de Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar helper negativo | Tester | Script Developer listo y parseado; no invocado | Ejecutar en un turno propio con OutputPath único; revisar login/logout/403/401 y baseline 5/10 sin exponer secretos |
| Ejecutar QA Angular y cotejo visual | Tester | Smoke API Developer PASS focal; QA WEB aún pendiente | Usar @Browser contra versión activa y registrar dictamen independiente; no heredar el resultado de API |
| Mantener asignación temporal A-SIN-CHAT | PO (Vladimir) | La fila ELFARO temporal fue autorizada para QA; login 200 y API denegó vista directa 403 | Mantenerla hasta que Coordinator indique cierre del caso dependiente; no modificar policy ni roles |
