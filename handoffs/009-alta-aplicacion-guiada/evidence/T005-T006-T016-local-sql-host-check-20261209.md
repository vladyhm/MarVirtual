# Evidencia Development — búsqueda de motor SQL local

**Fecha:** 2026-12-09 · America/Mexico_City  
**Resultado:** `BLOCKED / NOT_RUN`. No se identificó una instancia SQL Server local cuya base de prueba pudiera acreditarse como aislada.

## Comprobaciones de solo lectura

- `Get-Service | Where-Object { $_.Name -match 'SQL|MSSQL|SQLBrowser|SQLWriter' -or $_.DisplayName -match 'SQL Server|SQL Browser|SQL Writer' } ...` no pudo consultar el Service Control Manager: `Cannot open Service Control Manager on computer '.'. This operation might require other privileges.` No se confirmó estado ni nombre de servicio.
- El cliente `sqlcmd` está instalado en `C:\Program Files\Microsoft SQL Server\Client SDK\ODBC\170\Tools\Binn\SQLCMD.EXE`; no se conectó a ninguna instancia.
- Las claves de registro consultadas para nombres de instancias SQL (`HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\Instance Names\SQL` y variante WOW6432Node) no devolvieron instancias.
- `SqlLocalDB.exe` está instalado, pero la consulta previa `sqllocaldb info MSSQLLocalDB` falló con `Unexpected error occurred while trying to access the LocalDB instance registry configuration`.

## Disposición

La presencia del cliente `sqlcmd` no acredita un motor local ni su catálogo. Como no se pudo confirmar un servicio/instancia ni aislar su destino respecto de `mantarraya-dev`, se detuvo la comprobación sin conexiones, credenciales, scripts, fixtures ni cambios. AC-009-25/26/27 siguen `PARTIAL/NOT_RUN`. No se usó túnel, API/SQL remota, Docker, instalación, despliegue, smoke, QA, commit ni push.
