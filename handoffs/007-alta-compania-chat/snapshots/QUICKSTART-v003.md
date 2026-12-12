# Guía de validación — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Estado:** acceso A-CHAT comprobado por Tester; candidata y validación integral del alta pendientes. Seguir [Plan](plan.md), [Tasks](tasks.md), [contrato](contracts/company-registration-v1.md) y [matriz](tests/test-plan.md).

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
no es motivo para rehacer el login. A-SIN-CHAT y los gates de alta siguen pendientes.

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

## Comandos existentes, no ejecutados por esta entrega

```powershell
Set-Location MarVirtualWeb
npm test
npm run build
```

El patrón existente `node MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs`
opera un harness Angular/CDP, no demuestra alta007 ni SQL DEV. El proyecto
`../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj` contiene
ejecutores previos; la entrada007 deberá implementarse y documentarse en T008.

## Recursos futuros que deben entregarse

No ejecutar como si ya existieran:

- `tests/Invoke-Spec007Fixture.ps1`: modos Load/Verify/Reset, RunId y manifiesto;
  solo filas sintéticas propias, validación de principal/destino y guardas.
- `MarVirtualWeb/scripts/spec007-company-registration.mjs`: modos UI aislado y
  DEV integrado separados; salida por caso, screenshots/computed y manifiesto de
  candidato/versiones. No identidades dobles en producto.
- `Spec007CompanyRegistrationTests.cs`: SQL aislado, unicidad, autorización,
  estado y concurrencia; verificador de invariantes y fallos antes/después commit.

Cuando Development los complete, este archivo recibirá comandos exactos y la
salida real de preflight/smoke en su reporte. No basta un path planificado.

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
