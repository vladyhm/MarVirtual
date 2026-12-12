# Caso49 — preflight SQL y cotejo agregado read-only

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Candidata del caso:** fix23, paquete SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`. **Ejecución:** Development. **Alcance:** solo lectura; sin filas de usuario, SQL de escritura, DML, Load, Reset, cambios de SP, fixture o código.

## Preflight autenticado

Se utilizó `sqlcmd.exe` de Windows y el almacén autorizado `.secrets/Credenciales.env`, sección `DB development`. La contraseña se mantuvo únicamente en `SQLCMDPASSWORD` durante el proceso y fue retirada al finalizar. No se usó SSMS para autenticar sqlcmd, `sa` ni autenticación integrada. El túnel `127.0.0.1:11433` respondió; la comprobación efectiva devolvió `DB_NAME=MarVirtualDb_Dev`, `USER_NAME=marvirtual_dev`, `ORIGINAL_LOGIN=marvirtual_dev`, exit code 0.

## Contrato live de `MARVIRTUAL.Chat_ExploreAccess`

Consulta read-only de metadatos/definición en la misma conexión autenticada. El procedimiento existe y la definición activa contiene los marcadores de `APPLICATION_USER`, `LEFT_TO_RIGHT` y `RIGHT_TO_LEFT`, filtro por código y por nombre (`a.Code=@a` y `a.Name=@a`) y proyección reversa del resultado. La firma tiene exactamente siete parámetros: operador usuario/aplicación, relación, dirección y filtros de sujeto/compañía/aplicación. No se imprimió la definición íntegra.

**Resultado contractual:** PASS para la forma `APPLICATION_USER/RIGHT_TO_LEFT` y el filtro literal de nombre o código de aplicación. El nombre visible del chip App A es admisible por el predicado SQL; dirección RTL coloca la entidad User como salida izquierda. Por tanto, el contrato live no apoya la hipótesis de dirección incompatible o Name-vs-Code como causa del cero.

## Elegibilidad sintética agregada de App A

La consulta buscó únicamente el código y nombre reservados `SPEC006CHAT68QA_APP_A` / `SPEC006CHAT68QA App A`, y devolvió conteos, sin identificar cuentas ni filas:

- Aplicaciones que coinciden: `1`
- Memberships vinculadas totales: `2`
- Memberships elegibles con aplicación y membership activas y usuario activo, no bloqueado y no eliminado: `2`

**Resultado:** PASS; el baseline sintético vigente coincide con los dos memberships esperados del caso49. La consulta no devolvió IDs, nombres, emails ni valores personales.

## Conclusión y siguiente diagnóstico

En la candidata fix23 Tester observó cero elementos en Faro pese a que la base contiene dos memberships elegibles, y el contrato live acepta el filtro y dirección usados. La causa probable queda acotada al trayecto API/SP: el parámetro `ApplicationQuery` efectivo, su normalización o los parámetros enlazados en la llamada real. Esto requiere instrumentación/diagnóstico del request sintético con valores saneados (relación, dirección, filtro de aplicación y conteo del SP), sin imprimir filas. No se hizo parche. Caso49 permanece `FAIL` hasta encontrar la causa y obtener retest independiente.

**Comandos/consulta:** `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -W -s '|' -h -1 -Q <consulta read-only>`; consulta incluye guardas de `DB_NAME()`, `USER_NAME()` y `ORIGINAL_LOGIN()`. El resultado completo saneado fue: `PREFLIGHT|MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev`; `SP_CONTRACT|1|1|1|1|1|1`; siete filas `SP_PARAMS`; `FIXTURE_APP_A_COUNT|1|2|2`; `sqlcmd exit=0`.
