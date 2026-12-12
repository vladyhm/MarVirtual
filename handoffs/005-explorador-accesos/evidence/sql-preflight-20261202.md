# Evidencia SQL de SPEC 005 — 2026-12-02

Entorno: PowerShell de Windows en la máquina de desarrollo, usuario de proceso `vlady`; `sqlcmd` 17 desde `C:\Program Files\Microsoft SQL Server\Client SDK\ODBC\170\Tools\Binn\SQLCMD.EXE`.

La vinculación se leyó desde el almacén local `.secrets/Credenciales.env`. Se verificaron únicamente los metadatos: usuario configurado `marvirtual_dev`, base `MarVirtualDb_Dev` y destino `127.0.0.1,11433`. El valor de la contraseña no se imprimió, guardó en evidencia ni pasó como argumento. Se entregó al proceso `sqlcmd` temporalmente mediante `SQLCMDPASSWORD` y se eliminó al terminar.

Con SSMS cerrado (`Get-Process ssms`: cero procesos), se verificó el forward SSH y se ejecutó:

```powershell
sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, SUSER_SNAME() AS LoginName, USER_NAME() AS DatabaseUser;" -h -1
```

Resultado observado: `TunnelReachable=True`; `MarVirtualDb_Dev | marvirtual_dev | marvirtual_dev`; código de salida `0`. Consulta de solo lectura. No se comprobaron permisos de migración porque en esta verificación no se aplicó ninguna migración. No se usó `sa`, autenticación integrada ni SSMS para autenticar `sqlcmd`.

La primera llamada desde el sandbox fue bloqueada al abrir el socket; repetida con acceso de red autorizado, la verificación terminó correctamente. No se expuso ni rotó la credencial.

## Evidencia aislada API/SP

Comando ejecutado contra LocalDB temporal, no contra DEV:

```powershell
dotnet run --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'
```

El harness creó una base aleatoria `FaroSpec005_*`, aplicó scripts/SP del Explorador, ejecutó fixtures sintéticos y la eliminó al final. Resultado de consola: 39 PASS, cero FAIL/BLOCKED. Incluyó las seis relaciones en ambas direcciones, 12 seguimientos sin llamada extra al clasificador, homónimos, selección de usuario, Email/Teléfono, permiso, expiración, contexto, historial, dispositivos y exclusión de estados inactivos.

### Resultados por caso observados en la salida

- `PASS` — preflight SQL aislado y fixture SPEC005PQA reiniciable.
- `PASS` — relación directa/inversa: `COMPANY_APPLICATION`, `APPLICATION_SCREEN`, `SCREEN_ROLE`, `ROLE_USER`, `APPLICATION_USER`, `USER_DEVICE` (12 casos).
- `PASS` — seguimiento en ambas direcciones, sin nueva llamada al clasificador, para las mismas seis relaciones (12 casos).
- `PASS` — homónimos con ID distinto; seleccionar cuenta en búsqueda de aplicaciones; username exacto vs. correo parcial; roles por correo con filtro ELFARO; descripción de rol User filtrada a ELFARO.
- `PASS` — T005-34 solicitud de teléfono con homónimo, selección y retorno de teléfono sintético; consulta de email exacto; no llamar al clasificador. No incluyó buscar una cuenta por número telefónico.
- `PASS` — cero resultados/detalle bajo pedido; seguimiento sin Foundry y reapertura estructurada; dos compañías; revocación denegada antes de clasificar; expiración/limpieza de contexto; 15 aserciones de historial; datos de dispositivo sin token/ID; permiso denegado antes de Foundry.

Conteo: 1 + 12 + 12 + 14 = 39 casos `PASS` en total. La salida de cada comprobación individual se recibió en consola durante esta ejecución; este desglose conserva el resultado sin repetir la corrida.

Límite: este harness invoca el controlador/repositorio en proceso con clasificador controlado. No inicia Mantarraya por HTTP, Angular, ni un navegador; no prueba autorización JWT en middleware. Por ello aporta evidencia API/SP y de T005-34, pero no satisface por sí solo T034/SC-013 ni T043, que exigen el recorrido Angular integrado descrito en el Plan.

Advertencias observadas al compilar: NU1902/NU1903 de SixLabors.ImageSharp. No impidieron la ejecución.

## Dictamen

Preflight SQL DEV: **PASS** para destino, base y usuario efectivo. T034/SC-013 permanece **PARTIAL** y T043 permanece **BLOCKED** para el recorrido Angular integrado; no se recomienda `READY_TO_CLOSE`.
