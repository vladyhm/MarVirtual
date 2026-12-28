# T021 — cotejo visual offline de Roles y Pantallas

Fecha: 2026-12-12 · America/Mexico_City. Revisión de archivos ya existentes. No se abrió navegador ni sesión; no hubo requests, cambios de código, SQL, Open, Cancel ni Confirm.

## Referencias revisadas

| Referencia | Estado/captura | SHA-256 |
|---|---|---|
| Roles `T021-role-1440.png` / `T021-role-390.png` | Timeline inicial, desktop/móvil | `3461DA63291C27BBB76C983DC922093458F2447034EF2D194D2CE8E757DB128C` / `A21CF4FCCBD39D6D01A2B2013CB3406B64614A1F14BB767E561A3C93D054ECE7` |
| Pantallas `T021-screen-1440.png` / `T021-screen-390.png` | Timeline inicial, desktop/móvil | `3E9994FBC20FD1824AA4A5BB98BB7CFF5ED277A4224EEC99FD3B8F6DD915F740` / `A1BC7B531A4813F06A02917EE57AE041B147708DD106538075090B4704BE7302` |
| Roles `T021-review-1440.png` / `T021-review-390.png` | REVIEW antes de guardar, desktop/móvil | `8F55689E57D311EEF395EAD01AB9184F236027A17E648534A09E9A7ECA539A53` / `1D717831A291C9B76D8C7A43ED470BA12E2913DB18CDDE9E356BCA980C395065` |
| Roles REVIEW con composer móvil visible `T021-focus-error-scroll-retest-review-mobile.png` | Captura tras Tab/foco, 390×844 | `2D5AAEE74481AF2AD42E399B5A99943931CA540A1B1C572574EFC838006FECAA` |
| Pantallas REVIEW `review-desktop-1440x900.png` / `review-mobile-390x844.png` | T014 attempt-04; desktop es PNG full-page (1440×1268), móvil viewport | `E6E7EA5D3A1BCE35F1DE1AF44AFEE6A8050A46B891544CD768DD553549C0C6B9` / `6225638C1DABDA989AF17B62B7E53ED0E08C092CC8C85F8887621CCF39DD1176` |
| Estilos Roles `T021-review-styles.json` | Computed styles Role, 1440×900 y 390×844 | `7FF2670BF3D7C524782BCCC8AF8EE33BCB4F7CEC92DC4FCA9C99BDBDB4B635AC` |
| Baseline estilos/captura Pantallas `T027-mobile-review-20261212/result.json` | Computed styles móviles, 390×844 | `10D1FB9AE1E8D1A33A9D6F8496CCDEE41499377F9CE6AB3C19854D4F4730554A` |

## Parecidos observables

- En ambos flujos el panel muestra encabezado de captura y Cancel; el timeline usa línea vertical, marcadores circulares y color verde para pasos completados. Roles presenta Aplicación, Nombre y Descripción opcional; Pantallas presenta Aplicación, Código, Ruta, Título opcional y Orden opcional. La diferencia de cantidad/etiquetas corresponde a los campos del SPEC, no a un defecto visual.
- En REVIEW desktop aparecen el mismo armazón Faro, la tarjeta lateral de captura, una tarjeta de resumen clara con esquinas redondeadas, el chat y el composer. Las tarjetas muestran `Guardar` en verde y el banner de captura en azul. Roles resume Aplicación/Nombre/Descripción; Pantallas resume Aplicación/Código/Ruta/Título/Orden.
- Los textos visibles mantienen acentos y `ñ`: Roles muestra `Aplicación`, `Descripción`, `Revisa los datos del rol`; Pantallas conserva `Aplicación`, `Título` y `Ñandú`. No se aprecia mojibake en las capturas revisadas.
- En los estilos computados de Roles, la alerta conserva color `rgb(40, 109, 201)`, fondo `rgb(224, 236, 252)` y borde `rgb(172, 204, 248)`, iguales al baseline T027 de Pantallas. Composer e input móvil miden 324×38 px y 225×38 px; tipografía Inter 14 px, line-height 21 px; coinciden con el baseline T027. El resumen de Role usa `bg-light rounded-3 p-3 mb-3`, fondo `rgb(245, 246, 248)`, radio 8 px e Inter 14/21. El baseline T014 muestra el mismo patrón de tarjeta de resumen y `btn-outline-success` para Guardar.
- El baseline T027 registra marcadores completados en verde (`rgb(39, 174, 96)`) y la captura de Roles muestra visualmente el mismo tratamiento. La evidencia computada de Roles guardada no incluye el color computado de cada marcador, por lo que esta última comparación es visual, no una medición par a par.

## Diferencias y límites

- Las capturas desktop no tienen idéntico encuadre: T021 Roles es 1440×900 de viewport; la referencia T014 de Pantallas es una imagen full-page 1440×1268 aunque su viewport fue 1440×900. Permiten comparar patrón y contenido, no alineación pixel a pixel ni el mismo pliegue.
- En `T021-review-390.png`, con scroll inicial, el panel de Role continúa por debajo del viewport y el composer no aparece en esa captura; el screenshot de Pantallas T014 muestra un panel/chat superpuesto con composer anclado en el borde inferior y parte del timeline recortado. Son posiciones/estados de scroll diferentes, por lo que no se declara equivalencia móvil total a partir de esas dos capturas. El retest de Role posterior muestra que Tab al composer lo desplazó a y=793 y lo dejó visible en 390×844; prueba acceso focal por teclado, no sincronía visual completa de ambos REVIEW.
- El summary/chat de Roles y Pantallas contienen diferente cantidad de datos y líneas, por lo que alto del resumen y transcript difieren. No se midió el mismo fixture textual/longitud en ambos flujos ni se hizo comparación pixel a pixel. Las propiedades computadas guardadas de Pantallas T027 son focales a timeline/alert/composer; no contienen todos los nodos equivalentes de resumen y burbujas para un cotejo completo.
- `T016` acredita submit-success/alta completa de Role en un E2E aparte. No hay captura T021 de la pantalla posterior a Guardar que permita comparar ese estado con Pantallas; el criterio submit-success de T021 sigue `NOT_RUN`.
- Se conserva aparte la operación histórica de T021 cuya correlación no se guardó y cuyo estado terminal no pudo verificarse. Las operaciones de los retests recientes sí se cancelaron exactamente; no se intentó cleanup aproximado del caso histórico.

## Dictamen visual

El cotejo offline confirma el patrón visual general, timeline, acentos, resumen, chat y composer en Roles, y estilos focales compartidos para alerta/composer móvil. No demuestra conformidad visual completa en scroll/encuadre móvil ni en todas las propiedades y estados. T021 permanece `PARTIAL`; no es cumplimiento total ni QA global PASS.
