# Checklist de calidad — Alta de compañía desde Faro

**Fecha/zona:** 2026-12-07 · America/Mexico_City.  
**Fuente:** [SPEC 007](../spec.md). **Revisor:** Coordinator.  
**Semántica:** `[x]` acredita revisión documental del requisito, no implementación, prueba funcional ni aceptación del producto.

## Calidad de contenido

- [x] CHK001 — Objetivo y valor de usuario definidos; alcance funcional limitado a Compañías.
- [x] CHK002 — Secciones obligatorias del template resuelto cubiertas: historias/pruebas, requisitos, entidades, criterios de éxito y supuestos/dependencias.
- [x] CHK003 — Conversación y diagrama incluidos; adjuntos conservados como referencias, no como instrucciones adicionales ni permisos.
- [x] CHK004 — Referencias técnicas limitadas a lo necesario para acreditar fuentes, límites y fidelidad exigidos por el PO; no sustituyen Plan ni crean contratos ficticios.
- [x] CHK005 — Corrección visual posterior incorporada: cinco recuadros como Usuarios, «+» verde debajo dentro, sin botón independiente; Dispositivos conservado.

## Completitud de requisitos

- [x] CHK006 — Sin decisiones críticas abiertas: faltan D-001, D-002 y D-003, marcadas en la SPEC.
- [x] CHK007 — Flujos de borrador, captura, resumen, confirmación, rechazo y error tienen resultados verificables.
- [x] CHK008 — Reglas definitivas de datos y autoridad inequívocas: dependen del responsable/permiso/metadata aún no acreditados.
- [x] CHK009 — Criterios de éxito medibles, con cero/una fila, ausencia de accesos y preservación de comportamiento.
- [x] CHK010 — Pruebas de aceptación propuestas para todos los comportamientos pedidos, más concurrencia, resumen ajeno/histórico y respuesta perdida.
- [x] CHK011 — Casos límite y exclusiones expresos; no se permite fallback a REFA.
- [x] CHK012 — Dependencias y supuestos visibles; harness no se confunde con esquema oficial.

## Preparación de la siguiente fase

- [x] CHK013 — Fuentes originales de ambas confirmaciones y glifo localizadas; fuente Usuarios identificada para la nueva composición.
- [ ] CHK014 — Referencia visual ejecutable y foco del disparador integrado listos: PREP-VIS-007 pendiente, sin PASS visual.
- [x] CHK015 — Microcopia coherente aprobada: D-004 pendiente.
- [ ] CHK016 — Catálogo/responsable/permiso/mecanismo de escritura acreditados para READY_FOR_DEV: D-001..003 y PREP-DAT-007 pendientes.
- [x] CHK017 — QA L3 independiente y preparación de candidato/cuentas/fixtures/reset/evidencia requeridas, sin atribuir ejecución actual.
- [x] CHK018 — No hay aprobación, implementación ni pruebas funcionales inferidas; SPEC está DRAFT y escritura bloqueada.

## Dictamen documental

**Borrador completo para revisión y Clarify; no listo para Plan definitivo ni
READY_FOR_DEV.** Revisión inicial incorporó la corrección visual del PO y la
posición del «+» confirmada. Permanecen tres aclaraciones críticas, una
aprobación de microcopia y preparación técnica/visual pendiente.

No se ejecutaron builds, SQL ni pruebas de producto. La excepción a omitir toda
referencia técnica en una SPEC procede de la solicitud expresa del PO de
identificar archivos/clases originales, catálogo y permiso; se documentan como
fuentes y condiciones, no como implementación aprobada.

Revisión estática registrada en
[evidencia Coordinator](../../../handoffs/007-alta-compania-chat/evidence/COORD-revision-documental-20261207.md):
28 requisitos, 24 casos propuestos, 8 criterios, tres marcadores críticos,
enlaces locales comprobados y fences balanceados. No cambia los pendientes ni
acredita pruebas de producto.
