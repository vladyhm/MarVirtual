# Guía de validación — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Estado:** acceso A-CHAT comprobado por Tester; API751/SQLF906 disponibles, smoke integrado en curso, QA integral pendiente. Seguir [Plan](plan.md), [Tasks](tasks.md), [contrato](contracts/company-registration-v1.md) y [matriz](tests/test-plan.md).

## Entrar a DEV para QA sin intervención del PO

Seguir el [procedimiento reutilizable de login QA](../../handoffs/QA_LOGIN_DEV.md).
URL: `http://localhost:4200/login`, **@Browser integrado de este mismo chat**.
El helper existente consume A-CHAT desde SECRET en memoria y prepara un campo
por vez para pegado nativo Windows. No requiere `Get-Secret`, otro navegador,
puente HTTP ni que Vladimir inicie sesión. La instrucción y límites vigentes
están registrados en PO-007-DEV-017/018/019.

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Probe
```

Después del Probe y de limpiar input/clipboard, seguir la secuencia documentada:
foco nativo verificado → `Username` → pegar → `Clear` → foco password →
`Password` → pegar → `Clear` → botón normal `Iniciar sesión`.
Los valores no se incluyen en los argumentos. No ejecutar todas las acciones
seguidas sin los pegados y limpiezas intermedios. Confirmar autenticación y carga
de historial protegido por separado antes de continuar con los casos.

Tester ya acreditó el primer login y el acceso al historial en
[TEST-007-IAB-001](../../handoffs/007-alta-compania-chat/TEST_REPORT.md).
La consulta de control devolvió un error de disponibilidad del asistente;
no es motivo para rehacer el login. A-SIN-CHAT ya tiene preparación puntual
PO-021 (relación temporal sin CHAT), pero su prueba WEB propia sigue pendiente.

## Antes de ejecutar

1. Obtener aprobación del paquete y bloque concreto; confirmar destino DEV y
   límites. Metadata previa no autoriza migrar ni desplegar.
2. Revalidar raíz/selector/Git. Para API, Traer a carpeta separada y comparar;
   validar mapeo Docker antes de construir paquete.
3. Preflight SQL independiente `marvirtual_dev` / `MarVirtualDb_Dev` por
   `127.0.0.1,11433`; contraseña efímera, sin argumentos secretos. Comprobar
   permisos mínimos de tabla/esquema/CREATE TABLE/PROCEDURE y compatibilidad SET.
4. Preparar referencia visual original e Inter renderizada; cuentas A-CHAT y
   A-SIN-CHAT, fixture propio y reset. No sesión del PO ni fixture compartido006
   modificado por comodidad.
5. En base aislada representativa probar scripts e invariantes primero. Solo
   después, con alcance autorizado, aplicar a DEV y verificar objetos. Si hay
   duplicados o escritores incompatibles, bloquear sin limpiar datos.

## Recursos entregados y comandos de preparación

```powershell
npm --prefix MarVirtualWeb test -- --watch=false
npm --prefix MarVirtualWeb run build -- --configuration production
```

Builds y pruebas reales están en los reportes Developer. Estos comandos no
demuestran por sí solos aceptación. No usar el runner006/CDP para sustituir
el IAB de este chat.

### Angular aislado y originales

Harness r6 ya disponible en `http://127.0.0.1:4218/__spec007/runner`.
Faro sintético: `/administracion-accesos?scenario=ready&candidate=r6`;
original PreClinic: `/preclinic-original?candidate=r6`.
Leer `#spec007-font-status` en ambas rutas para acreditar caras Inter cargadas,
y `#spec007-counters` para separar preparación de envío. No confundir sus GUID
ni sus escrituras en memoria con datos de DEV. Proceso propio y manifiestos
en `handoffs/007-alta-compania-chat/evidence/DEV-ui-r6-font-observation-20261207.md`.

Para preparar otro servidor propio, con carpeta nueva de evidencia:

```powershell
node MarVirtualWeb/scripts/spec007-company-registration.mjs --serve --flow --port 4218 --evidence-dir handoffs/007-alta-compania-chat/evidence/DEV-ui/<carpeta-nueva>
```

No ejecutarlo si el puerto ya está ocupado por la candidata entregada. Este
script sirve solo el harness estático y no tiene modo integrado de negocio
implementado. No abre navegadores, no conecta API/SQL ni acepta credenciales.

### Fixture real DEV con identidad y propiedad acreditadas

`tests/Invoke-Spec007DevFixture.ps1` envuelve el fixture Load/Verify/Reset.
Lee solo A-CHAT (nombre de usuario) y la entrada SQL `#DB development` en memoria,
comprueba base/principal/CHAT y propiedad de la conversación antes de cargar.
El autodiagnóstico sintético no usa SECRET ni SQL:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode SyntheticSelfTest
```

Antes de Load, iniciar el alta en una conversación propia desde Faro real y
obtener del host `app-company-registration-summary` los atributos públicos
`data-company-conversation-id`, `data-company-view-id` y
`data-company-operation-id`. No usar IDs del harness. El wrapper recibe estos
tres GUID no secretos y un ManifestPath nuevo bajo el handoff007/evidence:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Load -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion-propia>/fixture-manifest.json -ConversationId <guid-propio> -ViewId <guid-propio> -OperationId <guid-propio>
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Verify -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion-propia>/fixture-manifest.json -ExpectedNewCompanyCount 0
```

Las marcas `<...>` son parámetros a sustituir, no comandos listos con datos
reales. Tras una aceptación acreditada, Verify exige
`-ExpectedNewCompanyCount 1`; tras rechazo,0. Reset usa el mismo manifiesto
original y retira solo sus filas/operaciones/vistas. No ejecutar Load/Reset
mutantes en paralelo ni reutilizar el manifiesto de otro ejecutor.
Registrar cada vista/operación posterior mediante Verify con sus
`-ViewId <guid-propio> -OperationId <guid-propio>` antes del Reset; no dejar
operaciones propias fuera del manifiesto.

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Reset -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion-propia>/fixture-manifest.json
```

Fuente y alcance: `handoffs/007-alta-compania-chat/evidence/DEV-fixture-dev-wrapper-20261207.md`.
El fixture temporal de A-SIN-CHAT es independiente y tiene otro Reset descrito
en [QA_LOGIN_DEV](../../handoffs/QA_LOGIN_DEV.md); conservarlo hasta terminar
todos sus casos.

### Proveedor aislado HTTP/SQL

El proyecto oficial de pruebas ya entrega modos focales, con LocalDB efímero
y host loopback propios. Ejemplo desde la raíz, siempre salida nueva:

```powershell
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-final-local ../API_dev handoffs/007-alta-compania-chat/evidence/<ejecucion-propia>/http-race.json
```

El modo `--spec007-provider-ownership-rollback-local` comprueba propiedad y
rollback conservador. Ver instrumentos/hashes y resultados propios en
`handoffs/007-alta-compania-chat/evidence/TEST-provider-20261207.md`.
No hace llamadas DEV ni sustituye el recorrido desde Angular.

## Recorrido de validación

1. Cargar/verificar fixture. Comprobar antes=0 para nueva compañía y relaciones
   sintéticas de control iguales. Abrir Angular en perfil aislado, dos tamaños.
2. «+»: comando exacto sin envío; borrador ajeno conservado; cuatro «+» sin acción.
3. Enviar: A-CHAT puede capturar; A-SIN-CHAT no. Falta un campo, Code duplicado y
   Name duplicado activo/inactivo; conservar el otro válido y comparar resumen.
4. Rechazar: cero filas. Editar: revisión anterior inválida. Aceptar: una fila,
   activa y sin accesos. Revocar acceso antes de aceptar: cero filas.
5. Forzar doble solicitud y concurrencia independiente; comprobar una fila y
   respuestas ligadas a la operación. Probar mismo Code y mismo Name por separado.
6. Fallar después de escribir pero antes de commit: rollback probado. Suprimir
   respuesta después de commit: retry recupera resultado, sin segunda fila.
7. Abrir otra vista/pestaña e historial; nonce/revisión viejos no pueden iniciar
   ni confirmar. Conservar resultados tras la poda de historial.
8. Ejecutar consultas e inserciones006 afectadas sobre baseline exacto por caso;
   mantener sus pendientes históricos sin renombrarlos PASS.
9. Reset/Verify solo fixture propio; entregar reporte y manifiesto de evidencia.

## Handoff QA

Development entrega fuente/build/SHA/imagen/URL exactos, smoke, accesos privados,
reset y referencias. Tester acredita desde su entorno y registra acuse previo
a IN_QA separado del resultado. Falta de recurso bloquea sus casos, no se omite.
No afirmar éxito funcional por build, Swagger, metadata o este documento.
