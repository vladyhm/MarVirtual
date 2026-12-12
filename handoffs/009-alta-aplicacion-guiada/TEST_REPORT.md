# TEST_REPORT — SPEC 009 Alta guiada de Aplicaciones

Fecha/zona: 2026-12-10 · America/Mexico_City. Nivel: L3. Tester independiente en el chat de coordinación. Alcance de esta entrega: T021 contraste WCAG 2.2 AA y disponibilidad de Narrador. No es dictamen global ni cierre de SPEC.

## Acuse y preparación

Recibí asignación directa del PO y revisé las reglas vigentes de Tester, Constitución/WORKFLOW, SDD_BLOCKS, matriz de pruebas y evidencia T021. Para los ratios reutilicé únicamente pares de colores computados en evidencias existentes cuyo estado visible está identificado; recalculé la razón WCAG a partir de RGB exactos y sin redondeo para el umbral. No ejecuté una nueva sesión Web/SQL porque el componente de Narrador no se pudo observar/controlar; no se repitieron pruebas acreditadas.

## Resultado T021

| Subcriterio | Estado Tester | Resultado |
|---|---|---|
| Texto — estado normal | PASS focal | Título 15.8047572560795:1; heading entidades 7.55737812967401:1; acción alta 5.20586291679739:1; placeholder/helper 4.58063512024053:1. Todos superan 4.5:1. |
| Estado Application: Nombre aceptado/Código pendiente | FAIL focal | El texto del aviso activo da 3.34012802233140:1 (<4.5:1); glyph del marcador Nombre 2.87293683095106:1 (<3:1); glyph y borde del marcador Código 1.52996465109864:1 y 1.22519979471290:1 (<3:1). |
| Indicador de foco / contornos normales | NOT_RUN | No consta en los recibos el color adyacente efectivo; no inferí desde capturas. |
| Contraste en error por Code duplicado | NOT_RUN | No consta el par efectivo computed texto/fondo/borde para ese estado. |
| Anuncios de campos, errores y cambio de paso mediante Narrador | NOT_RUN | `Narrator.exe` instalado, pero su ventana está protegida con mayor integridad que Computer Use; el helper no permite observar/controlar UI ni salida hablada. No se abrió un flujo nuevo. |
| T021 global | PARTIAL | Combina criterios focales ejecutados y pendientes; el FAIL de contraste y los NOT_RUN se conservan por separado. |

## Evidencia

Ver `evidence/T021-WCAG-Narrator-20261210.md`, que contiene los pares calculados, umbrales, límites de reutilización, intento de acceso a Narrador y hashes de las fuentes. No hubo autenticación, tráfico de negocio, fixture nuevo, escritura SQL, Guardar, despliegue, smoke general, commit ni push.
