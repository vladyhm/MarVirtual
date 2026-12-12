# SPEC007 — preparación UX mock session-denied

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend. Entrega focal solicitada por Coordinator para la UI de denegación; no es validación de expiración real ni de la sesión usada por el broker.

## Cambio exclusivo del harness

Se modifica únicamente `MarVirtualWeb/src/test-harness/spec007/main.ts`:

- `scenario=session-denied` prepara READY con QA007/Compañía sintética de QA al enviar el comando exacto.
- Al pulsar Aceptar, el servicio sintético incrementa confirm y produce `HttpErrorResponse`401/INVALID_SESSION, con el mensaje seguro «La sesión de prueba ha vencido. No se confirmó el alta.», antes de cualquier escritura mock.
- El flujo de producto existente aplica la denegación, revoca ambas capacidades y no consulta Status. No se modifica el flujo, auth normal, API, R4, SQL o comportamiento de otra entrada.

Fuente nueva SHA `892849D30A2656AD758A16212B8B820C64C6B43064D2429B04399A0C51545D9A`. Fuente r9 anterior preservada en `DEV-ui/T014-flow-20261208-r9/main-harness-r9-source.ts`, SHA `F27389D518B00DAEB5A0C1802FA7D7DB58334DFB14941A3FD32F7DA0819CDD5D`. Todos los activos existentes de r9 se cotejaron contra su manifiesto y permanecen intactos.

## URL y procedimiento de Tester raíz

URL: `http://127.0.0.1:4222/administracion-accesos?scenario=session-denied&candidate=r10`.

1. Usar el mismo IAB del chat; esta ruta es mock, no requiere cuenta ni credenciales.
2. Abrir la conversación sintética del historial. Pulsar «+» de Compañías y Enviar el comando preparado. Esperar resumen READY con ambos botones habilitados.
3. Pulsar Aceptar una vez. Comprobar aviso exacto visible y ambos botones deshabilitados/capacidades falsas. El estado del resumen puede permanecer READY con la aceptación revocada; no representa éxito.
4. Leer `#spec007-counters`: confirm1, status0, writes0. No mensaje de registro, sin retry automático ni nueva captura. Las demás cantidades reflejan únicamente la preparación de la vista y el historial sintético.

Listener comprobado `127.0.0.1:4222`, PID21004, sesión65399. Ruta estática HTTP200. El script no abre navegador, CDP, Chrome ni ventana visible. Developer conserva turno/proceso hasta que Coordinator ordene cierre después del QA raíz.

## Verificación técnica

- Se reutilizó el archivo existente de pruebas de CompanyRegistrationFlow: **21/21 PASS**, salida0. Sin añadir casos o cambiar tests. Su denegación403 existente ejerce la rama compartida con401; el comportamiento401 en DOM lo comprobará Tester.
- Build harness nuevo: salida0. Build normal DEV y Production: salida0.
- **DEV normal y Production son byte a byte idénticos a sus builds R4 previos.** La modificación queda fuera de ambos grafos. Los marcadores session-denied, harness, loginDEV y observador están excluidos de Production; Google permanece.
- Siete fuentes R4 y flowD90D5F… sin cambios; styles harnessD83A5F… idénticos. Sin API/SQL/SECRET/login ni Browser ejecutados por Developer; solo GET estático de la candidata mock.

Advertencias originales de Inter anidado/budgets inicial y estilos existentes conservadas, sin cambios de CSS o budgets.

## Artefactos

Directorio `DEV-ui/T014-flow-20261208-session-denied-r10/`:

- `build-manifest.json`, SHA `B885F9937E89363B0F276399D0C293573BF07A32E496839F496DE36A90FB2E95`.
- `main.js` generado, SHA `018B3C278FD9F8DAD227862184EFCB65CD70420E9E3B7F8F515FAF3C048C2765`.
- `styles.css` generado, SHA `D83A5F1C5EC1E0E8017FCAEBE39E75D5B435A613634C6A8DF7B93AB257D6AF58`.
- `release-manifest.json`: inventarios DEV/Production, comparaciones R4/r9, fuentes, pruebas y listener; corrige una transcripción del hash anterior a partir de su snapshot verificado. La primera metadata se conserva sin sobreescribir en `release-manifest-metadata-before-correction.json`; no produjo otro build ni cambio de fuente.
- `build.log` y `server.json`: preparación y proceso estático propios.

El caso futuro del broker con expiración natural y propuesta DEV diferente conserva su evidencia independiente. Esta preparación no permite afirmar mismo token, JWT expirado realmente, autorización servidor o AC14 E-DEV completo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Comprobar reacción UI ante401 | Tester raíz | Harness4222 preparado, 21 pruebas existentes PASS | Ejecutar procedimiento en el IAB y registrar controles/aviso/contadores propios |
| Complementar capa real AC14 | Tester raíz / broker autorizado | Propuesta DEV y token distintos; sin equivalencia supuesta | Conservar evidencia real de expiración natural y sus invariantes separada del mock |
| Mantener servidor mock | Developer frontend | PID21004/sesión65399 activos | Esperar orden de cierre tras QA, sin editar R4/producto |
