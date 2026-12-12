# Reset del fixture sintético T033

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Resultado:** `PASS` para reset y verificación exacta del fixture propio.  
**Destino/principal:** `MarVirtualDb_Dev` / `marvirtual_dev` (`127.0.0.1,11433`).

## Alcance y guardas

Se ejecutó únicamente el script versionado `evidence/T033-fixture/reset-application-fixture.sql`, SHA-256 `0136F12BBC2AFFE3C5D1D5D147A02ED5F1D56B1408172D7FCEC860E5EC7A6D72`. Antes de borrar, el script requiere la coincidencia exacta de esta tupla propia:

- Id: `5b4333fa-0be7-4cfc-9914-cdee4a9ac9ff`
- Code: `SPEC009T0335B4333FA0BE7`
- Name: `Spec 009 T033 synthetic fixture 5B4333FA`

También aborta si la base/principal no son los indicados, si no puede comprobar exactamente 11 claves foráneas entrantes o si encuentra dependencias. El DELETE está restringido a la tupla anterior y exige una fila eliminada.

## Ejecución y verificación

El primer preflight, ejecutado sin elevación, no conectó: `sqlcmd` reportó TCP timeout y `Login timeout expired`; no se ejecutó el reset en ese intento. Se repitió preflight por el canal de sandbox autorizado y se confirmó `MarVirtualDb_Dev|marvirtual_dev` antes de ejecutar el archivo SQL guardado.

Salida del reset: `RESET_OK | RowsDeleted=1 | FkGuardsChecked=11`. Después se hizo un preflight autenticado y una consulta de conteo limitada a la misma tupla ID+Code+Name; resultado `0`. No se listaron ni consultaron otras filas, no se borraron dependencias, y no se ejecutó una operación de negocio.

El reset no cambia el estado del diagnóstico de persistencia: T033 sigue `PARTIAL/BLOCKED` por `503 LIFECYCLE_UNAVAILABLE`. Solo deja limpio el fixture sintético propio.
