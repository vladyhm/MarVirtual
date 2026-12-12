# T027 — cotejo visual local de attempt-03

Fecha: 2026-12-11 (America/Mexico_City). Revisión estática de `attempt-03-screen-initial.png` frente a la captura comparada en `T027-attempt-02-visual-cotejo.md`; no se abrió navegador ni se generó otra captura.

## Resultado

Las imágenes attempt-02 y attempt-03 son byte-idénticas: ambas tienen SHA-256 `75D41DA18AB799B35DD88C006CDEB05E5C43CE7DC2D40266250D17B44C7E0848` y dimensión 983×560. Por tanto, esta comparación no agrega observables visuales nuevos a T027. En la captura duplicada siguen visibles: prompt Unicode `¿En qué aplicación?`; alerta azul de alta de pantalla en curso; botón `Da de alta una pantalla`; composer inferior con placeholder `¿En qué aplicación? Escribe para buscar y selecciona una coincidencia.`. Todos esos elementos ya estaban registrados en el cotejo attempt-02.

La captura es un recorte del panel del chat, no viewport completo. No permite valorar el panel/timeline lateral, composición global desktop, estado previo/posterior a consulta, móvil, foco, scroll ni estilos computados/ratios de contraste. La comparación anterior con la referencia Company sigue siendo la única comparación; el azul observado es consistente con el criterio aprobado para captura, pero el PNG no acredita estilos CSS ni conformidad integral.

## Dictamen

T027 no gana cobertura visual con attempt-03; permanece `PARTIAL`. Esto no altera los resultados conductuales focales de T029 attempt-03 ni convierte T029/T027 en QA global `PASS`.

## Referencias

- Captura attempt-03: `attempt-03-screen-initial.png`, SHA-256 `75D41DA18AB799B35DD88C006CDEB05E5C43CE7DC2D40266250D17B44C7E0848`.
- Captura attempt-02: `attempt-02-screen-initial.png`, el mismo SHA-256.
- Cotejo base: `T027-attempt-02-visual-cotejo.md`.
- Recibo conductual aparte: `attempt-03-result.json`, SHA-256 `C4C0FC3484A2438AD34492DF6B6459ECDE454A4A6E36CFBE4DD44C3673934A97`.