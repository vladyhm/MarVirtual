# T027 — cotejo visual local, T029 attempt-02

**Alcance:** solo lectura de la captura existente del estado inicial de Pantallas y de la referencia desktop aprobada de SPEC008. No hubo navegador, API, SQL, tests ni cambios de producto.

## Imágenes y dimensiones reales

| Imagen | Dimensión PNG | Contexto | SHA-256 |
|---|---:|---|---|
| `attempt-02-screen-initial.png` | 983×560 | Recorte de `.ai-main-card`; el viewport de la ejecución fue 1440×900, pero esta imagen no es una captura de viewport completo | `75D41DA18AB799B35DD88C006CDEB05E5C43CE7DC2D40266250D17B44C7E0848` |
| `handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png` | 1440×900 | Captura completa de referencia SPEC008 desktop, con página y panel de captura Company | `F84E3E722E70721E592D75E1B65A7E4552D07E9413DD1CBE71BAB0B24B429C00` |

## Cotejo de observables

| Elemento | Captura T029 | Referencia SPEC008 | Resultado y límite |
|---|---|---|---|
| Encabezado del chat | Marca/avatar y título «Asistente MarVirtualAI» arriba a la izquierda | Mismo patrón de encabezado dentro de la tarjeta derecha | Coincide en estructura visible. No se comparó geometría global porque T029 es un recorte. |
| Prompt inicial | Se ve «¿En qué aplicación?» y una sola burbuja de asistente; el recibo confirma 2 mensajes de flujo | La captura Company muestra preguntas del flujo en burbujas grises con el mismo estilo | Coinciden patrón de burbuja y colocación; el texto es específico de Pantallas. |
| Alerta | Visible azul claro en el encabezado: «Alta de pantalla en curso…» | La referencia Company muestra alerta verde durante captura | Diferencia de color observada. SPEC010 aprobado exige azul durante captura y verde solo tras confirmación del servidor; por tanto el azul observado corresponde al requisito de SPEC010. El PNG no verifica estado CSS computed. |
| Composer | Campo y botones se ven en el borde inferior del recorte; está visualmente presente | La captura completa SPEC008 no muestra el footer del composer dentro del área capturada al fondo | Presencia observable en T029; alineación exacta de la página o visibilidad de viewport completa no se puede cotejar con estos recortes distintos. |
| Timeline/panel lateral | No aparece porque el archivo T029 recorta únicamente `.ai-main-card` | SPEC008 muestra panel izquierdo, encabezado «Capturando compañías», botón Cancelar y timeline con círculos | No cotejable en la captura T029. No se declara el timeline SPEC010 conforme ni disconforme. |

## Evidencia faltante para T027

T027 queda `PARTIAL`. Falta captura de viewport completo desktop 1440×900 para comparar la composición general y el panel/timeline; no hay captura T029 móvil 390×844; tampoco hay capturas T029 de antes de la consulta y después de Cancel. El estado inicial observado solo cubre el recorte del chat. No hay computed styles, rectángulos ni métricas DOM junto a esta captura; color exacto, foco, contraste, scroll, comportamiento responsive y alineación fuera del recorte no se pueden inferir de píxeles estáticos. No se repitió el caso.

## Fuentes

- Referencia: `specs/010-alta-pantalla-guiada/design-references.md`, SHA-256 `D819DE6BDF015099C6E28476ADEB1AA388D9B78A63E704247BE6F05561C240DA`.
- Recibo de T029 attempt-02: `evidence/T029-AC010-12-20261211/attempt-02-result.json`, SHA-256 `E433814CAE05321F52216A677FA1916030A77FAD5607C3F36BC1953547E7E438`.
