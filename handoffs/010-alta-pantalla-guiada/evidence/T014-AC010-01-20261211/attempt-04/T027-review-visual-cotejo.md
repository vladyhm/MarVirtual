# T027 — cotejo focal de REVIEW en attempt-04

Fecha: 2026-12-11 · America/Mexico_City. Revisión documental de capturas ya generadas y de las fuentes vigentes. Sin navegador, API, SQL, CSS ni nuevos estados.

## Referencias y artefactos

| Artefacto | Dimensión/alcance | SHA-256 |
|---|---|---|
| REVIEW desktop `review-desktop-1440x900.png` | PNG 1440×1268; página completa desde viewport 1440×900 | `E6E7EA5D3A1BCE35F1DE1AF44AFEE6A8050A46B891544CD768DD553549C0C6B9` |
| REVIEW móvil `review-mobile-390x844.png` | PNG 390×844; viewport 390×844 | `6225638C1DABDA989AF17B62B7E53ED0E08C092CC8C85F8887621CCF39DD1176` |
| Recibo E2E | estados/respuestas sanitizados | `2916B56E0BA8D62BCE5C3EB5A954BBF1D12927D18192F92293AB488CEA95CC90` |
| Referencia aprobada `design-references.md` | T009 mapea variante y límites; no es evidencia de T027 | `D819DE6BDF015099C6E28476ADEB1AA388D9B78A63E704247BE6F05561C240DA` |
| Fuente UI `access-admin-page.html` | estructura del panel y resumen | `2221703E68CFA137A7C07FF74C53FE427406189CF333D5047E50EE7147E36BEF` |
| Estilos UI `access-admin-page.scss` | estilos compartidos y breakpoints | `C08D052F8AA0D69DC6FA4B6F2A53DD723F772419CD891D7F6E07414DC7C8BBC7` |

## Observables cubiertos

- En desktop se aprecia el encabezado «Capturando pantallas», Cancel, el timeline de Aplicación/Código/Ruta/Título/Orden y el resumen completo. Aplicación HINEBA, valores sintéticos, enlaces Editar y Guardar están visibles. Los círculos de pasos completados son verdes.
- El patrón de resumen corresponde a `bg-light rounded-3 p-3 mb-3`; Guardar usa `btn-outline-success` y Cancel `btn-outline-primary`, según la referencia aprobada. En la captura no se aprecia una variación estructural obvia frente al patrón Company.
- La alerta azul «Alta de pantalla en curso» aparece antes de Confirm, como requiere SPEC010. La referencia de Company histórica la muestra verde durante la captura; para este SPEC prevalece el criterio aprobado de azul hasta confirmación del servidor.
- El título de fixture «Pantalla Ñandú…» y las etiquetas/valores observables conservan acentos y `ñ`; no se observa mojibake en estas imágenes.
- Las capturas documentan el estado REVIEW antes del Confirm; el resultado E2E registra que el postcheck se ejecutó después, pero este cotejo no revisa visualmente la pantalla posterior a guardar.

## Hallazgos y límites

- La captura desktop es `fullPage` (1440×1268), aunque el viewport configurado fue 1440×900; sirve para observar el resumen y timeline completos, pero no sustituye una captura estricta del área visible del viewport.
- La captura móvil es 390×844. Muestra el inicio del panel de captura, pero el panel/timeline queda recortado por debajo del encabezado y cubierto por la tarjeta del chat; el resumen REVIEW no aparece dentro de la imagen. El recibo E2E confirma visibilidad DOM, no visibilidad completa dentro del viewport. No se declara conformidad visual móvil del panel/resumen.
- No hay `getComputedStyle`, medidas/rectángulos, comparación pixel por pixel, foco, contraste, scroll ni referencia aprobada específica de REVIEW móvil en este artefacto. No se infieren esos criterios desde los píxeles.
- El estado inicial y etapas anteriores a REVIEW tampoco se capturaron en attempt-04. Las capturas previas ya existentes de SPEC010 mantienen sus alcances y no se repitieron.

**Dictamen T027:** `PARTIAL / cotejo focal de REVIEW desktop`. El contenido y patrón visual de REVIEW quedan observados en desktop; el móvil muestra recorte del panel/resumen y los estilos computados y otros estados quedan sin evidencia. No es PASS global ni dictamen Tester.
