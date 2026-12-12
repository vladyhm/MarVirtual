# Quickstart de análisis — SPEC 011

Este paquete está en borrador. No contiene instrucciones para ejecutar escrituras ni para desplegar.

1. Coordinator valida las decisiones de `clarify.md`, el contrato actual y la matriz de cobertura.
2. Product Owner aprueba SPEC, Plan, Tasks y plan de prueba antes de implementación.
3. Tras aprobación, Development hace preflight SQL/API por la vía rutinaria ya documentada; no solicita secretos ni datos al PO.
4. Development prepara fixture sintético propio, baseline, correlación y cleanup exacto antes de iniciar el caso principal.
5. Desarrollo de proveedor API precede al cliente consumidor. Primero E2E alta en DEV; después bordes.
6. Tester L3 emite dictamen independiente. La orden formal de cierre corresponde al PO.

