# Cierre de SPEC 008 — excepción del Product Owner

**Estado:** `CLOSED_BY_PO_EXCEPTION`  
**Fecha:** 2026-12-09 · America/Mexico_City  
**Autorización:** [PO-008-034](AUTHORIZATIONS.md#po-008-034--cierre-del-spec-008-por-excepción)

## Decisión

El PO ordenó explícitamente cerrar el SPEC 008. Se registra cierre por excepción; no equivale a aprobación integral de QA. Los resultados y las limitaciones originales permanecen en `TEST_REPORT.md`, `QA_COVERAGE.md`, `DEV_REPORT.md` y `CURRENT_TASK.md`.

## Estado que se conserva

- **T012:** PASS focal observado en DEV para `/view` y captura de Name. La imagen OCI exacta no quedó acreditada; no se atribuye el resultado a un digest de candidata.
- **T013:** `PARTIAL`. Hay PASS focal para flujo positivo, cancelación, comportamiento visual, teclado/foco y anclaje móvil. Permanecen sin completar la verificación integrada de autoscroll con overflow, la lectura comparativa exacta de historiales, y la conciliación de cinco discrepancias de la suite histórica de página (33/38) frente a T005/T011/T017 y las expectativas de Cancelar. El 503 de Guardar se probó como simulación local de UI, no como fallo devuelto por Mantarraya. R4 tuvo una desviación del runner; Developer corrigió el fail-closed en r5 con sintaxis y regresión offline 10/10, sin retest funcional independiente de r5.
- **T023:** PASS técnico de aplicación/verificación en DEV conforme al estado vigente de `CURRENT_TASK.md`.
- **T024:** `PARTIAL` acotado: el rechazo al guardar el código duplicado y la conservación del borrador tuvieron PASS focal; no se hizo conteo SQL directo para acreditar cero filas y el marcador integrado del campo duplicado tuvo una discrepancia visual.
- **Conversación temporal:** la eliminación física al cancelar fue remitida a SPEC 009 por PO-008-032; no se presenta como implementada ni verificada en SPEC 008.

## Aceptación del riesgo residual

Por PO-008-034, el PO acepta estos resultados parciales y sus límites para cerrar el alcance administrativo de SPEC 008. Este cierre no cambia políticas de permisos, no despliega a producción, no altera los dictámenes de Tester ni autoriza nuevas pruebas o cambios fuera de este SPEC. No se registra `QA_PASSED` ni un PASS global.

## Fuentes

- `CURRENT_TASK.md` — tabla y estado final.
- `AUTHORIZATIONS.md` — autorización append-only PO-008-034.
- `TEST_REPORT.md` y `QA_COVERAGE.md` — dictámenes de Tester preservados.
- `DEV_REPORT.md` — entrega técnica, incluido runner fail-closed r5.
