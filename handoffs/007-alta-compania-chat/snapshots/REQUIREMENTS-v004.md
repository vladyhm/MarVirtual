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

- [x] CHK006 — Sin decisiones funcionales críticas abiertas: D-001..003 resueltas por Q-001..003 en la SPEC.
- [x] CHK007 — Flujos de borrador, captura, resumen, confirmación, rechazo y error tienen resultados verificables.
- [x] CHK008 — Datos/autoridad inequívocos: PO responsable, acceso vigente al CHAT, límites reales50/100 y unicidad independiente de código/nombre; metadata e impacto comprobados.
- [x] CHK009 — Criterios de éxito medibles, con cero/una fila, ausencia de accesos y preservación de comportamiento.
- [x] CHK010 — Pruebas de aceptación propuestas para todos los comportamientos pedidos, más concurrencia, resumen ajeno/histórico y respuesta perdida.
- [x] CHK011 — Casos límite y exclusiones expresos; no se permite fallback a REFA.
- [x] CHK012 — Dependencias y supuestos visibles; harness no se confunde con esquema oficial.

## Preparación de la siguiente fase

- [x] CHK013 — Fuentes originales de ambas confirmaciones y glifo localizadas; fuente Usuarios identificada para la nueva composición.
- [ ] CHK014 — Referencia visual ejecutable y foco del disparador integrado listos: PREP-VIS-007 pendiente, sin PASS visual.
- [x] CHK015 — Microcopia coherente aprobada: D-004 resuelta por Q-004, con los dos textos exactos.
- [ ] CHK016 — Preparación y aprobación para READY_FOR_DEV completas: diseño de catálogo/responsable/permiso/mecanismo definido; ejecución de PREP-DAT-007 y aprobación del paquete aún pendientes.
- [x] CHK017 — QA L3 independiente y preparación de candidato/cuentas/fixtures/reset/evidencia requeridas, sin atribuir ejecución actual.
- [x] CHK018 — No hay aprobación, implementación ni pruebas funcionales inferidas; SPEC está DRAFT y escritura bloqueada.

## Dictamen documental

**Clarify completo; Plan/Tasks y matriz preparados para Analyze. No READY_FOR_DEV.**
Las cuatro decisiones funcionales están resueltas; quedan la preparación real
visual/datos y aprobación del paquete. El checklist formal pasó13/18→16/18:
CHK006/008/015 pasan, sin regresiones. En la revisión de coordinación posterior
se actualizó la descripción de esos criterios para reflejar las respuestas.

No se ejecutaron builds, SQL ni pruebas de producto. La excepción a omitir toda
referencia técnica en una SPEC procede de la solicitud expresa del PO de
identificar archivos/clases originales, catálogo y permiso; se documentan como
fuentes y condiciones, no como implementación aprobada.

Revisión estática registrada en
[evidencia Coordinator](../../../handoffs/007-alta-compania-chat/evidence/COORD-revision-documental-20261207.md):
28 requisitos, 24 casos propuestos, 8 criterios, tres marcadores críticos,
enlaces locales comprobados y fences balanceados. No cambia los pendientes ni
acredita pruebas de producto.
