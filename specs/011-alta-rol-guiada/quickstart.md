# Quickstart de implementación — SPEC 011

Paquete aprobado para implementación DEV por PO el 2026-12-12. Mantener los gates y límites de SPEC/Plan/Tasks; producción excluida.

1. Coordinator valida las decisiones de `clarify.md`, el contrato actual y la matriz de cobertura.
2. Aprobación PO registrada en `handoffs/011-alta-rol-guiada/AUTHORIZATIONS.md`; no pedir aprobación por cada tarea rutinaria.
3. Development realiza preflight SQL/API por las vías rutinarias ya documentadas; no solicita secretos ni datos al PO.
4. Development prepara fixture sintético propio, baseline, correlación y cleanup exacto antes de iniciar el caso principal.
5. Desarrollo de proveedor API precede al cliente consumidor. Primero E2E alta en DEV; después bordes.
6. Tester L3 emite dictamen independiente. La orden formal de cierre corresponde al PO.

