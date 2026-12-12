SPEC006 T045 — Loader sintético para DEV compartido
Fecha/zona: 2026-12-03 · America/Mexico_City

Alcance aprobado por PO: fixture `SPEC006CHAT68QA` aditivo en `MarVirtualDb_Dev`, servido por API T042; sin base/instancia paralela.
Preflight SQL anterior (sólo lectura, SSMS cerrado): `sqlcmd` autenticó `marvirtual_dev` en `MarVirtualDb_Dev`; `CREATE ANY DATABASE=0`, `ALTER ANY DATABASE=0`, `CREATE TABLE=1`; DML disponible en las tablas fixture consultadas. Compañías/apps examinadas por código; no se leyeron usuarios ni roles reales. No se modificaron filas.
Validación del loader: PowerShell parser PASS y T-SQL `SET PARSEONLY ON` PASS sobre el primer borrador. Después se añadieron más guardas y verificaciones; se pasó revisión estática local, pero no se repitió PARSEONLY sobre la versión final porque SSMS quedó abierto y no se ejecutan más comandos SQL hasta que se cierre. El script `Invoke-Spec006DevFixture.ps1` valida SSMS cerrado, base y principal, lee `DB development` en memoria y limpia la variable de entorno al terminar; contraseña no va en argumentos ni salida.
Intento de ejecución `Load`: BLOQUEADO antes de invocar sqlcmd porque `Get-Process Ssms` detectó SSMS abierto. No hubo conexión ni DML. Responsable de desbloqueo: PO/usuario local; requisito mínimo: cerrar SSMS y mantener el túnel DEV disponible.
Estado fixture: no cargado; `Load/Reset/Verify` funcionales aún sin corrida integrada. No enviar Chat68 a la API hasta que `Load` y `Verify` pasen.
Comando Tester: `pwsh -NoProfile -File specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1 -Action <Load|Reset|Verify>`.
