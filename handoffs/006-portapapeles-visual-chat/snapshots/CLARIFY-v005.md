# Clarify — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** `DRAFT`.

## Decisiones y fuente

| ID | Tema | Decisión / fuente | Estado |
|---|---|---|---|
| Q-001 | Temporalidad | El PO corrigió expresamente: sólo los botones seleccionados no se guardan; todo el resto del chat se queda como está. Historial, mensajes, borrador y contexto conservan comportamiento previo. Sustituye la instrucción inicial incompatible. | RESUELTA |
| Q-002 | Pieza exacta | El PO respondió con capturas del componente: **Badge / Flat / Small / Cyan**, fondo `#06AED4`, Inter Medium 12 px, texto blanco, padding 2×8 px, altura de instancia 20 px. El nodo Figma `25:1096` confirma variante visual y radio 6 px. Se descarta `btn-primary`. Capturas originales preservadas en `references/`. | RESUELTA — capturas expresas PO |
| Q-003 | Correspondencia con código | Ante la diferencia entre Figma y recursos locales, el PO ordenó «usa lo que esta en la plantilla». Se usa el Badge plano nativo `badge bg-secondary`, documentado en el ejemplo Angular, con Cyan/Secondary `#00D3C7` y tamaño/peso/padding/radio originales; no se fuerza #06AED4 ni altura 20 px de Figma. Excepción limitada a la pieza. | RESUELTA — instrucción expresa posterior PO |
| Q-004 | Tipografía del componente de relaciones | El PO resolvió el bloqueo de fuentes: «el bloqueo visual por fuentes. Sigue las de la plantilla». Se adopta Inter, la familia base de `Plantilla/angular/src/assets/scss/_variables.scss`, para títulos y textos del componente que declaraban Wix Madefor Display o Instrument Sans. Se conservan todos los demás valores y estilos. | RESUELTA — PO-006-VIS-003 |
| C-003 | Tipo e identidad | Usar metadatos estructurados de las seis entidades; no extraer entidad/ID del texto. Identidad opaca de resultado no equivale a PK ni concede permiso. | RESUELTA — solicitud PO y diseño de contrato |
| C-004 | Selección | Un elemento por tipo; sólo clic/activación explícita; conservar lista. Reemplazo local/idempotencia. | RESUELTA — solicitud PO |
| C-005 | Inserción | Último cursor válido; sin posición, final; conservar texto y no enviar ni consultar. Rango marcado no se reemplaza; insertar al comienzo del rango conserva todos los caracteres. | RESUELTA — solicitud PO y consecuencia de «sin borrar» |
| C-006 | Contexto | Cajas no son filtros, no se envían al servidor ni a Foundry. Abrir historial no las llena; contexto del chat sigue vigente. | RESUELTA — PO / Q-001 |
| C-007 | Legacy | Mensajes sin metadata permanecen legibles y no seleccionables; no se rehidratan consultando ni se interpretan strings. | RESUELTA — consecuencia de selección sólo estructurada |
| C-008 | Datos | Sin nuevas tablas ni migración; proyección API puede usar identidades ya retornadas por SP. Las selecciones nunca se serializan dentro del mensaje. | RESUELTA — límite PO y lectura de código |
| C-009 | QA | Angular real en navegador aislado, identidad/respuestas sintéticas sólo en harness; comando/reset/evidencia; arranque independiente antes de READY_FOR_QA. | RESUELTA — petición PO |
| C-010 | Límite del borrador | Mantener 2.000 caracteres. Inserción que excede el máximo se rechaza completa con feedback existente; cero truncación/separadores añadidos. | RESUELTA — límite de fuente y conservación de texto |

## Cobertura de ambigüedad

Se hicieron dos preguntas, ambas respondidas; una instrucción posterior resolvió
la correspondencia con la plantilla (Q-003). Función/límites, datos/identidad,
ciclo de vida, interacción/accesibilidad, atributos de calidad, seguridad,
dependencias, errores, restricciones, terminología y aceptación están claros.
Q-003 fija la fuente de código que prevalece para esta pieza. GAP-VIS-001 queda
resuelta por esa decisión, sin alegar equivalencia con #06AED4. `visual-map.md`
mantiene GAP-FONT-001 y la preparación de referencias/acciones accesibles como
tareas técnicas con responsable, no pruebas ejecutadas.

## Orden del PO

Completar SDD hasta Analyze. Sin implementación, tests/build, conexión SQL ni
despliegue en esta etapa. En la primera elaboración se resolvieron rutas por
lectura. La orden posterior «ejecuta en este orden CLARIFY,PLAN,TASK y ANALYZE»
habilita ahora los scripts documentales oficiales de esas etapas, sin alterar
sus archivos ni autorizar ejecución del producto. La selección de feature no
representa aprobación.

## Reejecución formal — SDD-006-002 / paso 1: Clarify

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ejecutó
`check-prerequisites.ps1 -Json -PathsOnly` desde la raíz y se confirmó
`specs/006-portapapeles-visual-chat/`. El campo BRANCH del resolver identifica
la feature, no una rama Git creada; Git real sigue en `main`.

No se detectaron ambigüedades críticas que requieran preguntas nuevas.
Preguntas en esta reejecución: 0; se conservan las dos respuestas previas y la
instrucción Q-003. Checklist: 16/16 → 16/16, sin regresiones ni casillas alteradas.

| Categoría revisada | Resultado |
|---|---|
| Alcance, actores y comportamiento | Claro; seis atajos y chat actual conservado. |
| Datos, identidad y ciclo de vida | Claro; tipo/ID opacos de resultado, seis posiciones sólo en memoria. |
| Interacción, estados y accesibilidad | Claro; seleccionar, insertar sin borrar/enviar, límites y teclado. |
| Calidad, seguridad y privacidad | Claro; cero llamadas en acciones locales y autorización vigente. |
| Dependencias e interfaces | Claro en producto; preparación técnica pendiente con tareas/proveedores. |
| Errores, límites y conflictos | Claro; legacy, inválidos, homónimos, cursor, longitud y respuesta tardía. |
| Restricciones y alternativas | Claro; Angular/Mantarraya/Badge nativo, sin SQL ni tecnologías nuevas. |
| Terminología y señales de aceptación | Claro; FR/SC/casos separados de preflight y QA. |

No hay hooks `before_clarify`/`after_clarify`: `.specify/extensions.yml` no existe.
Salida: Clarify completado; siguiente etapa Plan. El paquete permanece DRAFT.

