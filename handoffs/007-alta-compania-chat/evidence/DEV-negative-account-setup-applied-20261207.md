# PO-007-DEV-021 — fixture negativo aplicado y acceso normal comprobado

**Fecha/zona:** 2026-12-07T23:08–23:10-06:00, America/Mexico_City. **Productor:** Developer técnico. **Autorización verificada antes de ejecutar:** `../AUTHORIZATIONS.md`, PO-007-DEV-021, respuesta expresa «Autorizar relación temporal solo para QA DEV». Propuesta aprobada SHA `78ED3BF0EB8CB06C6974846D698C5F2A7A7A131A53008AC9FAD2E66AA18E5047`.

**Resultado:** una relación temporal A-SIN-CHAT→ELFARO aplicada y conservada para el QA independiente. Login normal200, pantallas200 con cero resultados, listado protegido de CHAT403 y logout200. Es preflight de Developer por API; **no PASS de Tester ni QA WEB**. No se retiró la fila antes de las pruebas de Tester.

## Operación exacta ejecutada

Helper `Invoke-Spec007NegativeAccountFixture.ps1`, modo Apply, con SQL `Spec007NegativeAccountFixture.sql`, solamente en el destino `127.0.0.1,11433` / `MarVirtualDb_Dev` / `marvirtual_dev`. Se verificaron principal y base efectivos en una conexión nueva antes de empezar la transacción SERIALIZABLE.

La transacción volvió a comprobar: cuenta única habilitada, ELFARO único y activo, cero relación previa incluso inactiva, cero roles para esa aplicación, esquema de cinco columnas esperado y ausencia de trigger DML habilitado. Se insertó una sola fila en `security.ApplicationUsers`, `IsActive=1`, `JoinedAt` fijado una vez en UTC y `LastAccessAt=NULL`. Se verificó después=1 y roles=0 antes del commit. No se activó una fila preexistente, creó cuenta, asignó rol/pantalla, concedió GRANT ni modificó policy o SECRET.

El manifiesto contiene alias, aprobación, RunId de prueba, marca UTC y una **prueba opaca de integridad de la identidad** calculada dentro de SQL con las claves y el RunId. No contiene IDs claros, UserName, correo o valores de credenciales. Se escribe antes de confirmar la transacción; el resultado de Apply acredita aparte el commit. Una segunda llamada Apply se rechaza si el manifiesto ya existe.

| Estado de fixture | Resultado observado |
|---|---:|
| Relación antes | 0 |
| Filas insertadas por Apply | **1** |
| Relación después | **1** |
| Fila coincide con claves internas, sello y estado | **1** |
| Roles de la cuenta en ELFARO | **0** |
| Reset ejecutado | **No** |

Manifiesto inmutable: `DEV-negative-account-fixture-20261207/fixture-manifest.json`, SHA `B33C33949388FA060E18B2D1314E6C3A8C395F4F8FBB1F63AAACDE34C387CCE6`.
Resultado de commit: `DEV-negative-account-fixture-20261207/apply-20261208T0508356361068.json`.

## Preflight real de autenticación y autorización

Se ejecutó **una sola vez después del fixture** el login normal de la misma A-SIN-CHAT desde su sección exacta del almacén. Usuario/contraseña, respuesta y tokens se consumieron solo en memoria. Se validaron aplicación ELFARO, coincidencia de identidad de respuesta y cero roles de sesión. No se intentó otra identidad.

| Operación normal vía `http://localhost:4200` | Estado HTTP observado | Resultado |
|---|---:|---|
| `POST /api/Auth/login` | **200** | Cuenta autenticada, cero roles de sesión |
| `GET /api/Auth/my-screens` | **200** | Cero pantallas; `ACCESOS_SISTEMAS` ausente |
| `POST /api/RAG-MarVirtual/conversations/list` con `{}` | **403** | Servidor deniega CHAT con sesión normal |
| `POST /api/Auth/logout` de esta sesión | **200** | Revocación de su refresh token confirmada |

No se envió consulta al asistente, inicio/operación de alta, confirmación ni escritura de compañía. El logout solo cerró la sesión técnica de Developer; **la relación temporal permanece** para que Tester pueda crear su propia sesión. Los efectos estándar del login (LastLoginAt/refresh) conservan la autorización y comportamiento normales; no se restauraron manualmente.

Evidencia: `DEV-negative-account-postsetup-preflight-20261207.json`, SHA `7DA8CFC863339B706EEA2A129B53CD3AF15B41A2C7D7ED2627B8C1CE9FCC19DD`. Fuente de AuthController revisada en el preflight: `48887B5D87709217A6691508639F04712BB9D2AE7ACD8F3C67639FF700AB1E09`. Imagen API observada por esta llamada: `NO_DISPONIBLE`; no se infiere un SHA de imagen desde la fuente.

Los JSON previos del 401 y diagnóstico permanecen sin modificación. Aquel bloqueo queda explicado por la relación ausente; no se reetiqueta el intento original como exitoso.

## Verificación posterior y reset preparado

Se ejecutó Verify después del login/logout y después de añadir una guarda del hash de SQL para uso futuro. Ambas verificaciones fueron de lectura, con cero filas cambiadas; la relación sigue exactamente identificada, `LastAccessAt` sigue NULL y no hay roles. Evidencias:

- `DEV-negative-account-fixture-20261207/verify-20261208T0509145339176.json`.
- `DEV-negative-account-fixture-20261207/verify-20261208T0510153595997.json`.

Desde la raíz, la comprobación disponible es:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Invoke-Spec007NegativeAccountFixture.ps1 -Mode Verify
```

**Solo cuando Coordinator confirme que terminó todo el QA que depende de la cuenta negativa**, ejecutar:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Invoke-Spec007NegativeAccountFixture.ps1 -Mode Reset
```

Reset carga el manifiesto existente, verifica su alias/aprobación y hash de SQL, resuelve internamente la misma identidad y comprueba su prueba opaca. Repite guardas de destino, cuenta, aplicación, roles y esquema. Solo puede borrar la fila con la clave compuesta exacta y el mismo `JoinedAt` UTC, `IsActive=1`, `LastAccessAt=NULL`. Debe borrar exactamente una fila y dejar la pertenencia en cero. Si cambió el estado, sello, identidad, roles o trigger, aborta y conserva la fila; no borra por prefijo ni hace cascadas programadas. No hay retirada automática al finalizar un preflight ni entre Developer y Tester.

El código no acepta credenciales o IDs reales por argumentos; Mode es el único parámetro. No vuelve a crear la relación desde Verify/Reset. Los resultados usan archivos nuevos con fecha y no sobrescriben el manifiesto o evidencias previas.

## Herramientas entregadas a Tester

URL de login: `http://localhost:4200/login`, usando **el navegador integrado de este mismo chat**. Cuenta aprobada: A-SIN-CHAT; sección exacta `# Usuario SIN ACCESOS portal FARO (QA)`.

Se preparó `Stage-ASinChat-Clipboard.ps1` para los comandos `Probe`, `Username`, `Password`, `Clear`, con el mismo mecanismo del [procedimiento de login QA](../../QA_LOGIN_DEV.md), exclusión de historial/nube y lector restringido a esa sección. **No ejecutar el lector A-CHAT cuando se verifica A-SIN-CHAT.** Confirmar foco nativo y navegador antes de cargar un campo; limpiar clipboard después de cada pegado y no tomar captura con valores reales. No se ejecutó staging real desde esta entrega; su sintaxis se comprobó con cero errores. La capacidad de controlar el IAB corresponde al runtime de Tester.

El helper técnico `Invoke-Spec007NegativeAccountPostSetup.ps1` ya generó su evidencia Developer y no la sobrescribe. Tester debe generar su propia ejecución/evidencia, no presentar ese resultado como propio.

## Huellas de herramientas

| Recurso | SHA-256 |
|---|---|
| SQL exacto Apply/Verify/Reset | `8B0E0A745798B068288A84692812FCD9DA75118CA14A6387FAE6C8FBB9BC3F55` |
| Helper utilizado para Apply, conservado como `Invoke-Spec007NegativeAccountFixture-apply-version.ps1` | `7A9F75E82E897B9936A232969C162511FBAB441A368AF247458FEBC736C21031` |
| Helper vigente, con verificación adicional de hash SQL antes de Verify/Reset | `BBD7753E193BDFAC54D8CFAE97201847EEA836DCE2993103633D5F35891D361B` |
| `Invoke-Spec007NegativeAccountPostSetup.ps1` | `D0396DC98C1F425A5D992A5629B645B9E4EF439A66301C9AA47F91441C6060E2` |
| `Stage-ASinChat-Clipboard.ps1` | `B43DECB334DC3632963ED0B3A2D1A44621D133304ECCAD98642AC96720CC1A55` |

La guarda de hash se añadió después del Apply sin modificar el SQL ni el manifiesto; la versión realmente utilizada quedó archivada. No se ejecutó Reset para probarla sobre la fila que Tester necesita.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar negativo formal con sesión nueva | Tester | Fixture presente; Developer acreditó200/200/403/200 por API | Usar su sesión A-SIN-CHAT, comprobar acceso/denegación y tentativa de alta según candidata, con evidencia propia |
| Mantener fixture durante los casos dependientes | Coordinator | Relación temporal activa por PO-021; sin roles ni pantallas | Evitar reset entre comprobaciones; conservar el alcance y la ventana QA |
| Retirar la fila al terminar todo el QA | Developer | Reset listo y autorizado, todavía no ejecutado | Cuando Coordinator lo ordene, ejecutar Mode Reset y acreditar fila eliminada/basal0 sin otros cambios |
