# Cobertura QA — SPEC 008

**Productor:** Tester independiente. **Última actualización:** 2026-12-09 · America/Mexico_City. **Candidata exacta:** `NO_VERIFICABLE`; ninguna observación de este addendum se atribuye a un digest o imagen identificados.

| Caso / grupo | Estado | Capa comprobada | Evidencia / límite |
|---|---|---|---|
| T004 · tres historiales sintéticos | PASS histórico independiente, 3/3 | API/lista y contenido sintético en ejecución previa | No repetido. Evidencia previa en `evidence/TEST-T004-20261208/`. |
| AC-008-20 · alerta Info normal | PASS de subcomprobación; criterio completo PARTIAL | Angular local, sin transición a registro | Una alerta `role=alert`, clase `alert-info`, texto exacto y computed styles en desktop/móvil. Evidencia `evidence/TEST-T013-local-ui-20261209/result-final.json` y capturas. No PASS de candidata/integración. |
| AC-008-16 · franja de entidades en estado normal | PARTIAL | Angular local | Componente visible; seis etiquetas en DOM y sin desbordamiento de página. No se probó el modo de alta, restauración ni scroll interno de franja móvil. |
| AC-008-14/15 · Timeline y alerta Success/transición | BLOCKED | No probada | Abrir flujo depende de la operación autorizada T012; no se llamó `/view`. |
| AC-008-01..13, 17..19, 21..22 | BLOCKED/PENDIENTE por caso | No probada en esta pasada | Exigen registro/captura, estado de error, conversación sintética preparada o API/candidata funcional. No se ejecutó `/capture`, `/confirm`, escritura, ni regresión de búsqueda con conversaciones no sintéticas. |

Esta cobertura separa los chequeos locales del estado de integración. El retest T012 y la matriz integral T013 conservan sus dictámenes propios y pendientes en `CURRENT_TASK.md` y `TEST_REPORT.md`.
