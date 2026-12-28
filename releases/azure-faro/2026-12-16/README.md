# Paquete Azure — Faro

Preparado: 2026-12-16, America/Mexico_City (UTC-06:00). Estado: PREPARADO, NO EJECUTADO. Destino único: `MarVirtualDb`. Solicitud PO: preparar y conciliar, sin aplicar. No hay conexión ni escritura en Azure, ni commit/push.

## Contenido y orden

| Archivo | Propósito |
|---|---|
| `INSTALAR.sql` | Entrada SQLCMD: preflight, transacción única 010–040 y verificación 090. |
| `000_preflight.sql` | Solo lectura: contexto, contrato de columnas base, ausencias esperadas, duplicados canónicos de compañías e identidad ELFARO. |
| `010_estructura.sql` | Esquema MARVIRTUAL, 13 tablas MARVIRTUAL y 3 de Google, columnas calculadas de compañías, PK/unique e índices actuales DEV. |
| `020_restricciones.sql` | FK y 29 CHECK actuales DEV, habilitados con validación de datos. |
| `030_procedimientos.sql` | 23 SP MARVIRTUAL, Application_Create y 6 Auth_Google: una sola versión actual por procedimiento. |
| `040_version_esquema.sql` | Única fila técnica de versión SPEC007; no es bitácora administrativa. |
| `050_aprovisionar_acceso.sql` | Paso separado: aplicación ELFARO, FARO_ADMIN, pantalla y relaciones para un usuario Azure existente y elegible. Parámetro de operador NULL impide escrituras hasta completarlo. |
| `060_permisos_api.sql` | Paso separado: GRANT EXECUTE por objeto a usuario de base API existente; parámetro NULL impide ejecución. No concede acceso directo a tablas, db_owner, bootstrap ni reversión Google. |
| `090_verificar.sql` | Solo lectura: presencia de los 46 objetos. No sustituye pruebas funcionales. |
| `MANIFIESTO.json`, `SHA256.json` | Inventario, destino, conciliación y huellas. |
| `VALIDACION_*.json`, `evidencia/` | Comprobaciones estáticas y snapshots de metadatos, sin filas de negocio. |

Las rutas de este documento son relativas a esta carpeta. Los archivos SQL usan UTF-8 con BOM. No usar la carpeta evidencia como entrada de despliegue: `instalador-expandido.sql` es únicamente la expansión empleada para analizar sintaxis.

## Conciliación con DEV

Fuente de estructura: consulta autenticada de solo lectura a `MarVirtualDb_Dev` con usuario `marvirtual_dev`, incluyendo columnas, identidad, collation, defaults, columnas calculadas, índices, claves y CHECK. Fuente de SP: `sys.sql_modules` del mismo DEV. No se tomaron versiones draft ni cadenas de migraciones históricas como versión final. No se copiaron datos de negocio ni secretos.

Se conservan las definiciones efectivas, incluyendo corrección Status de Pantallas y variantes Google compartidas con RUTTO. Únicas transformaciones de SP: cabecera CREATE/ALTER a CREATE OR ALTER y guard de base DEV a MarVirtualDb en `Chat_RoleRegistration` y `Chat_UserRegistration`. Se preservan Unicode, textos y lógica restantes. La validación detectó un problema de codificación en la primera extracción; se descartó y repitió con archivo Unicode UTF-16LE de sqlcmd antes de producir este paquete.

Los seis SP Google se incluyen para soportar el login Google de Faro; conservan compatibilidad RUTTO vigente sin crear objetos del módulo RUTTO. No se cambia `User_GetNotificationRecipientsByAction` ni objetos ajenos. Si Google no se habilita en API, sus tablas vacías no habilitan ese acceso por sí solas. No se ejecutan `Auth_Google_BootstrapAccess` ni `Auth_Google_RevertBootstrapAccess` durante instalación.

El ID ELFARO es `B412433E-F36B-1410-89C1-007ABD9C3A9B`, requerido por la policy actual de la API. El script de acceso lo valida. No genera ID alternativo. El operador se identifica por UserId Azure, no por una identidad de DEV. No reactiva usuarios o memberships existentes ni sobreescribe rutas incompatibles.

## Uso posterior, únicamente tras autorización de ejecución

1. Obtener respaldo/punto de restauración de Azure y registrar recuperación. Confirmar candidato API y configuraciones Faro, método de autenticación y usuario de base API. Este paquete no despliega API ni Web ni configura OAuth.
2. Validar huellas SHA256 y abrir conexión a la base real `MarVirtualDb`. Ejecutar el preflight solo lectura cuando se autorice. El paquete está diseñado para instalación inicial según `../DataBase/DBGeneral.sql` respecto de la raíz del proyecto. Rechaza objetos Faro/Google ya existentes y tipos de columnas base distintos; ante deriva, preparar paquete incremental, sin borrar ni forzar objetos.
3. Usar `INSTALAR.sql` en modo SQLCMD, ejecutor con salida al primer error y directorio de trabajo en esta carpeta para resolver `:r`. Requiere CREATE SCHEMA/TABLE/PROCEDURE, ALTER en los esquemas/tablas afectados y REFERENCES, o un principal de migración equivalente previamente autorizado. No usar el usuario runtime API para migrar por rutina.
4. El instalador envuelve 010–040 en una transacción. `:ON ERROR EXIT` y XACT_ABORT detienen errores. Si se usa una sesión interactiva y queda una transacción abierta tras error/cancelación, ejecutar ROLLBACK en ESA sesión antes de cualquier otra acción. No reintentar con una transacción pendiente. Después de COMMIT, no hay rollback destructivo automático: recuperar desde punto de restauración/procedimiento de recuperación acordado si fuese necesario. No ejecutar DROP de tablas compartidas.
5. Revisar y completar `@OperatorUserId` en 050 y `@ApiDatabaseUser` en 060 con los valores de destino aprobados. Ejecutarlos aparte y en ese orden solo cuando se autoricen. Son transaccionales y reutilizan relaciones existentes compatibles; no cambian permisos existentes a la baja. Si se modifica el paquete, regenerar huellas antes de aprobarlo.
6. Verificar estructura con 090 y luego hacer smoke/login/autorización según la liberación acordada, sin usar producción como laboratorio. No declarar PASS funcional con comprobación de presencia. Las denegaciones explícitas y permisos heredados de la cuenta API necesitan comprobarse en destino; GRANT no elimina un DENY existente.

## Validación realizada y límites

- 50 comprobaciones estáticas PASS: correspondencia de las 30 definiciones vigentes con las únicas adaptaciones declaradas, 16 tablas, ausencia de caracteres de sustitución Unicode y ausencia de destino DEV en SQL.
- Parser Microsoft ScriptDom TSql160: cero errores en los ocho scripts componentes y en la expansión del instalador SQLCMD.
- No se ejecutó ninguno de los scripts preparados, ni siquiera contra DEV. No se ensayó DDL/compilación enlazada en una base desechable, ni se comprobó Azure real, permisos, planes, filas/duplicados reales o funcionamiento API/Web. La validación sintáctica no acredita esas condiciones.
- Los catálogos base, datos, defaults/permisos preexistentes y configuración API se conservan. El preflight comprueba columnas; las restricciones/FK/índices de catálogos preexistentes deben revisarse contra el Azure efectivo antes de aplicar. No es un sincronizador general de bases.
- No hay fixtures, conversaciones, cuentas QA, contraseñas, hashes de contraseña, tokens, secretos ni bitácora administrativa en el paquete. Las definiciones de tablas de autenticación y SP conservan su contrato; los snapshots son metadatos.

Git: rama `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, modificaciones previas conservadas. SPEC activa 014; no se altera su estado ni se declara publicación autorizada desde su SDD. La autorización vigente de este chat abarca únicamente preparación.
