# Seguimiento vigente — SPEC011 Alta guiada de Roles

**Fecha/zona:** 2026-12-12 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; implementación entregada en DEV. `AC-011-01` tiene `PASS_FOCAL_DEV`; QA L3 independiente y cierre siguen pendientes.  
**Alcance vigente:** solo DEV y candidato `mantarraya-dev`; no producción, permisos, commit ni push.

## Cambio desde el estado previo

Se implementó y publicó `role-registration/v1`, junto con la persistencia aditiva autorizada. Angular ya integra la selección estructurada de Application y la captura del Role. Build/pruebas técnicas pasaron y se completó el primer E2E de punta a punta.

En el primer E2E, la respuesta de Guardar no coincidió con una alerta interna que esperaba el script. No se reenvió la confirmación: lectura de esa misma operación encontró `COMMITTED`, paso `DONE`, `ResultRoleId` 1067 y exactamente un Role. La respuesta final de la interfaz es un mensaje del chat cuando el panel se cierra. Corregida esa aserción de automatización, una segunda ejecución focal pasó con confirm 200 y mensaje visible. Se limpiaron de forma transaccional ambos fixtures y operaciones sintéticos; postcheck restauró el baseline y verificó cero asignaciones.

## Auditoría SPEC010 incorporada

- Se evitó reintentar el Guardar incierto: se consultó la misma operación primero.
- El recibo de QA conserva código de confirmación, correlación, estado, candidato y cleanup. La aserción revisa la salida real de UI, no una alerta que deja de renderizarse al cerrar el panel.
- El E2E exitoso entrega captura, HTTP, ID generado, invariantes, limpieza y estado del browser en un paquete verificable.
- Solo la primera prueba de escritura necesitó recuperación; una repetición con una hipótesis diferente (aserción) confirmó el flujo. No se convirtió esto en permiso fragmentado ni se pidió decisión rutinaria al PO.

## Tabla global de pendientes reales

| Referencia / acción | Responsable | Estado verificable | Dependencia / condición de salida | Evidencia / faltante |
|---|---|---|---|---|
| T020 · Permisos y alcance L3 | Tester | `PARTIAL`; A-SIN-CHAT/A-MFRIOS recibieron 403; ApplicationId sintético inexistente obtuvo 404 `APPLICATION_NOT_ELIGIBLE` y Cancel exacto `CANCELLED` | Runtime de Application inactiva `NOT_RUN`; el plan prohíbe crear/desactivar Application para fabricar fixture, y no hay una inactiva existente autorizada | TEST_REPORT SHA `6DECBA775FB3FAF6662F3B5BDE4A95DD5FC052D4187109B39E2173EC74D7E6E9`; T020d receipt SHA `F3CB55D57E15A58751E75197DBD5F64037A9961493FED2A803158C5CA1CDDF74`; DEV_REPORT SHA `71FF90B32AEE9A054FD86AD76E563B04D0F30840467166D519988A60007EACEA` |
| T021 · Comparación visual y uso móvil | Tester | `PARTIAL`; error, foco, scroll móvil y T021a ARIA `PASS_FOCAL_TESTER`; cotejo visual offline confirma patrón general/estilos focales | Cotejo runtime equivalente falló dos veces antes de callback/login, sin Open ni requests de negocio; equivalencia total no demostrada; histórico sin correlación/cleanup verificable no se limpia por aproximación. Submit-success visual `NOT_RUN` (alta funcional T016 sí PASS focal) | TEST_REPORT SHA `6DECBA775FB3FAF6662F3B5BDE4A95DD5FC052D4187109B39E2173EC74D7E6E9`; cotejo offline `T021-visual.md` SHA `BFBBF0AAA7FAD757A3A4D19D4DB73839EC53FD63BC96F5A7F8AAE244084B8633`; bloqueo runtime SHA `D3B3A114B2D55748A993FD8EA7858DB0CF0925940408ADB28A8FAE6D326BAE1F` |
| T023 · Orden formal de cierre SPEC011 | PO (Vladimir) | `NO EMITIDA`; SPEC abierto | Emitir orden formal si acepta cerrar conservando T020/T021 como parciales y todos los `NOT_RUN` explícitos; no declarar QA L3 PASS | T020/T021 y sus límites constan en TEST_REPORT; T022 conciliada en CURRENT_TASK y Tasks |
## Estado operativo

T020: ambos alias negativos recibieron 403 focal; el GUID de Aplicación inexistente obtuvo 404 `APPLICATION_NOT_ELIGIBLE`, Cancel exacto `CANCELLED` y cleanup de sesión 200/204; Application inactiva sigue NOT_RUN por falta de fixture. T021: error visible, foco, scroll móvil, semántica ARIA y cotejo visual offline PASS focal; el intento de comparación runtime equivalente falló dos veces antes de callback/login y no emitió requests. No se repitió después. La equivalencia total y el estado visual post-Guardar no se demostraron; la alta principal sí está cubierta aparte por T016. Permanece un intento histórico sin correlación ni cleanup verificable y no se tocó por aproximación. T022 está conciliada; T020/T021 siguen PARTIAL, QA L3 global no PASS y cierre formal no emitido.
## Evidencia de implementación y prueba

- Reporte Development: `DEV_REPORT.md`.
- Contrato actualizado: `specs/011-alta-rol-guiada/contracts/role-registration-v1.md`.
- Candidato API SHA-256 Preparar/Enviar: `1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D`; ver `evidence/T011-api-candidate.md`.
- E2E Developer AC-011-01: `evidence/T015-e2e.md`; JSON SHA-256 `2040B49D45DCDE833AD10856583767BFF55F71010DCDBA973C38C89FD5AC77EF`; screenshot SHA-256 `BD03EEFFE6523A6CBBE2AC86644FAD7B55E637160DBC2B7CCBEB1309CE533AB9`.
- Recovery de la primera confirmación (sin reenvío): `evidence/T015-state-recovery.json` SHA-256 `17F380F21FCF62CD93A4EB36136AFAE30D5E681F929284EEB4F3A18268D55536`.
- Cleanup y postcheck SQL: exit 0; checksums en `evidence/T015-e2e.md`.
- Angular: 167/167 pruebas PASS en 16 archivos; build PASS. API: build PASS, 35/35 contratos en ejecución válida; SQL transaccional PASS.


## Estado de calidad

La prueba manual del PO y el `PASS_FOCAL_DEV` no se convierten en QA L3. No declarar READY_FOR_QA hasta que el bloque funcional y las regresiones estén completos y Tester emita su dictamen. T022 está conciliada; no declarar cerrado el SPEC sin orden formal T023.














