# Resultado de instalación SQL Faro en Azure

Fecha de reporte: 2026-12-16T10:43:46.608105-06:00. Zona America/Mexico_City (UTC-06:00).

**Resultado: INSTALACIÓN SQL APLICADA Y VERIFICADA.** Destino `sql-mantarraya.database.windows.net / MarVirtualDb`. Autorización SDD y ejecución: `A-AZURE-20261216-01`, aprobación explícita del PO en este chat. Administrador y permisos API quedan pendientes por orden expresa.

## Ejecución

| Paso | Resultado | Evidencia |
|---|---|---|
| Aprobación adenda de liberación Azure | APROBADA por PO | `ADENDA_SDD_AZURE_APROBADA.md`, `AUTHORIZATIONS.md` |
| Verificación huellas paquete/respaldo | PASS | hashes comprobados antes de preflight e instalación y paquete nuevamente después |
| PITR Azure | VIGENTE | reconsulta previa a instalar: base Online; earliestRestoreDate 2026-12-09T16:41:56.197985Z. Punto elegido 2026-12-16T16:20:00Z dentro de ventana |
| Preflight 000 fresco | PASS | `preflight.json`, 2026-12-16 10:41:47 México, sqlcmd exit 0, PREFLIGHT_OK |
| Instalación transaccional 010–040 | PASS | `install.json`, 2026-12-16 10:42:20 México, sqlcmd exit 0, COMMIT y verificación del instalador |
| Verificación detallada read-only | PASS, 38 comprobaciones | `verificacion-detallada.json` y `azure-metadata.json` |
| 050 Aprovisionamiento administrador | NO EJECUTADO / PENDIENTE | Excluido expresamente por PO |
| 060 Permisos API | NO EJECUTADO / PENDIENTE | Excluido expresamente por PO |

La revisión automática rechazó el primer intento antes de iniciarlo, por falta de adenda SDD aprobada. Tras aprobación expresa del PO se registró la adenda, se repitió preflight y el intento autorizado sí se ejecutó. Se conserva `install-blocked.json` y el resultado anterior como evidencia histórica; no se eludió el rechazo con una vía alternativa.

## Comprobaciones posteriores

- 16 tablas y 30 SP: presentes los 46 nombres exactos del manifiesto, sin faltantes o extras dentro del inventario Faro/Google.
- Los 30 SP coinciden con DEV conciliado y las únicas adaptaciones aprobadas (cabecera CREATE OR ALTER y guard MarVirtualDb para Roles/Usuarios).
- 159 filas de metadatos de columnas coinciden: columnas de las 16 tablas y las dos calculadas persistidas de GeneralCompanies.
- 39 índices/claves indexadas cotejados, incluidas las dos claves únicas Faro de compañías; 90 filas de metadatos de columnas de índices coinciden.
- 17 FK y 29 CHECK: definiciones coincidentes, habilitadas y confiables (`is_disabled=0`, `is_not_trusted=0`).
- Firma técnica SPEC007 v1 presente y correcta.
- Los cambios se observan persistidos desde una conexión posterior independiente del proceso de instalación. No se requirió rollback.

## Paquete y recuperación

Paquete conservado sin modificaciones: `releases/azure-faro/2026-12-16/`, rutas relativas a la raíz del proyecto. SHA256 de `SHA256.json`: `aa08c5cb40ac32dc1aacb9db2cae57496305565cebc509048a54fbed77e46c14`.

Respaldo: `../DataBase/Recovery/MarVirtualDb-20261216T163513Z/MarVirtualDb-20261216T163513Z.bacpac`, SHA256 `e3b91d88ffa41036e00b0c1efa885902f13cfc126576d413986e2c9ec6033378`. PITR previo al cambio: 2026-12-16 10:20 México; retención móvil 7 días. No se restauró ni se ensayó importación. No fue necesario utilizar recuperación.

## Límites y pendientes

La instalación SQL no declara funcionamiento global de Faro. No se hicieron pruebas de negocio en Azure, login, QA funcional independiente, despliegue API/Web, aprovisionamiento de administrador, grants API, importación de datos DEV ni cambios de infraestructura. No se ejecutaron procedimientos de bootstrap o reversión Google. Los únicos datos insertados por la instalación son la fila técnica de versión; no se copiaron usuarios, secretos ni conversaciones. Las credenciales se mantuvieron en memoria.

No se hizo commit/push ni cierre de SPEC. Los documentos inmutables del paquete continúan describiendo su estado al prepararse; este reporte documenta su ejecución real. Las exclusiones de las SPEC DEV previas permanecen; esta liberación tiene la autorización particular de la adenda Azure.
