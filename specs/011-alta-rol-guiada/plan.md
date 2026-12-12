# Plan — SPEC 011 Alta guiada de Roles

**Estado:** propuesta para revisión/aprobación.  
**Nivel:** L3 propuesto.  
**Destino propuesto:** DEV de la API compartida en Mac y Angular local, solo después de aprobación del paquete y gates aplicables. Producción excluida.

## Estrategia

Reutilizar el proceso visual y la captura temporal de Pantallas cuando sean compatibles; no copiar sus defectos ni asumir que `/chat` es seguro para capturar valores. Crear Rol mediante contrato HTTP del API compartido y persistencia de servidor. Angular no accede directamente a SQL. Usar el índice único existente, autorización server-side, parámetros y transacción según patrón del proveedor. No cambiar esquema si la inspección confirma que las columnas y constraints existentes bastan.

## Bloques y dependencias

1. **B1 — Investigación y contrato:** inventario completo de rutas de alta de Roles, SP/capa persistencia, policy, Application selector, captura temporal, correlación e idempotencia; establecer contrato y permisos. Sin mutaciones.
2. **B2 — Preflight y fixture:** preflight SQL DEV autenticado antes de cualquier consulta/mutación; recibir conexión API/QA por rutas existentes. Crear Rol de prueba sintético bajo una Aplicación elegida de alcance y registrar baseline/correladores/reset exacto.
3. **B3 — Proveedor API/persistencia:** validación, policy server-side, duplicidad concurrente, respuesta estable y recuperación por estado. Pruebas unitarias/contractuales; sin cambiar API paralela ni producción. Publicación DEV por runbook aprobado, congelando y cotejando SHA.
4. **B4 — Cliente Angular:** reutilizar flujo de Pantallas, conectar identidad estructurada de Aplicación sin confirmación redundante, capturar Name/Description, resumen editable, Cancelar, errores y estado incierto. Sin cambio visual salvo aprobación específica.
5. **B5 — E2E principal y bordes:** primero alta real de punta a punta en DEV y verificación exacta de una fila/ID/relación y cero asignaciones; luego bordes y regresiones focales.
6. **B6 — QA L3:** Tester independiente con contexto QA propio, candidato comprobado, evidencia, cleanup y dictamen separado. Coordinator recomienda cierre; solo PO cierra formalmente.

## Protocolo de intentos para evitar repetición

Tope operativo de **dos intentos por escenario**, no obligación de repetir ni permiso de enviar dos escrituras:

- Antes del primer intento se arma un recibo con SPEC/caso, commit/candidato/hash, ambiente, preflight, fixture y baseline, etapa, request/correlation/operation/revision IDs completos en memoria, resultado HTTP/SQL y tiempos, estado anterior/posterior y cleanup exacto. Se retienen IDs completos solo en evidencia restringida cuando haga falta; el resumen visible es saneado.
- El primer intento mide todas las señales previstas y tiene guardas de parada por duplicado, pérdida de correlación, fixture no aislado, identidad/candidato no demostrados o riesgo de datos.
- Un segundo intento solo procede si la hipótesis y la señal que medirá cambian de forma explícita, el resultado previo permite repetir sin duplicar y el runbook lo permite. Para respuesta perdida se consulta status/view de la misma operación antes de cualquier POST nuevo; no se repite una escritura a ciegas.
- Tras dos resultados inconclusos/fallidos, detener únicamente ese caso con causa y evidencia; seguir casos independientes. No encadenar nuevos wrappers/reintentos con la misma señal ni solicitar permiso rutinario por intento.
- No repetir PASS; no pedir al PO que valide login, túnel, servidor o preflight rutinario ya cubiertos.

Este protocolo es una disciplina de ejecución/evidencia, no criterio nuevo de producto ni puerta para bloquear todos los casos.

## Seguridad y datos

- La identidad de sesión se toma del servidor; no confiar en `userId`, permisos ni `ApplicationId` libre declarado por cliente.
- Validar en servidor permiso para alta y alcance sobre Aplicación en la escritura. Revalidar estado aplicable de la Aplicación al guardar.
- Nombre duplicado: manejar conflicto del índice único de forma estable; no depender de `SELECT` seguido de `INSERT` sin transacción/constraint.
- Solo fixtures sintéticos propios y reset/cleanup correlacionado. No tocar roles de negocio, RoleScreens/UserRoles ni permisos.
- El preflight SQL obligatorio antecede consultas o migraciones; un fallo bloquea solo casos que dependen de SQL.

## Entrega

Orden de prueba: AC-011-01 primero; luego límites/duplicidad/selector/Cancel/respuesta incierta; regresión focal de Pantallas/Aplicaciones solo en componentes cambiados; preparación y dictamen independiente L3. Publicar exacto candidato API DEV conforme runbook y evidenciar el SHA de Preparar/Enviar. Sin smoke/QA ni implementación hasta aprobación SDD y gates.

