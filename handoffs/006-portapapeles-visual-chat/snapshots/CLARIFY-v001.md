# Clarify — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** `DRAFT`.

## Decisiones y fuente

| ID | Tema | Decisión / fuente | Estado |
|---|---|---|---|
| Q-001 | Temporalidad | El PO corrigió expresamente: sólo los botones seleccionados no se guardan; todo el resto del chat se queda como está. Historial, mensajes, borrador y contexto conservan comportamiento previo. Sustituye la instrucción inicial incompatible. | RESUELTA |
| Q-002 | Botón exacto | Figma 1:40 contiene fichas cian (Inter 12 px, peso 500, 20 px de alto). El PO pidió botones azules de plantilla; se presentaron `btn btn-primary` (12 px, 600) y `btn btn-primary btn-sm` (13 px, 600), ambas con padding 6×10 px. Espera respuesta; no inventar equivalencia ni sobrescribir estilos. | PENDIENTE |
| C-003 | Tipo e identidad | Usar metadatos estructurados de las seis entidades; no extraer entidad/ID del texto. Identidad opaca de resultado no equivale a PK ni concede permiso. | RESUELTA — solicitud PO y diseño de contrato |
| C-004 | Selección | Un elemento por tipo; sólo clic/activación explícita; conservar lista. Reemplazo local/idempotencia. | RESUELTA — solicitud PO |
| C-005 | Inserción | Último cursor válido; sin posición, final; conservar texto y no enviar ni consultar. Rango marcado no se reemplaza; insertar al comienzo del rango conserva todos los caracteres. | RESUELTA — solicitud PO y consecuencia de «sin borrar» |
| C-006 | Contexto | Cajas no son filtros, no se envían al servidor ni a Foundry. Abrir historial no las llena; contexto del chat sigue vigente. | RESUELTA — PO / Q-001 |
| C-007 | Legacy | Mensajes sin metadata permanecen legibles y no seleccionables; no se rehidratan consultando ni se interpretan strings. | RESUELTA — consecuencia de selección sólo estructurada |
| C-008 | Datos | Sin nuevas tablas ni migración; proyección API puede usar identidades ya retornadas por SP. Las selecciones nunca se serializan dentro del mensaje. | RESUELTA — límite PO y lectura de código |
| C-009 | QA | Angular real en navegador aislado, identidad/respuestas sintéticas sólo en harness; comando/reset/evidencia; arranque independiente antes de READY_FOR_QA. | RESUELTA — petición PO |
| C-010 | Límite del borrador | Mantener 2.000 caracteres. Inserción que excede el máximo se rechaza completa con feedback existente; cero truncación/separadores añadidos. | RESUELTA — límite de fuente y conservación de texto |

## Cobertura de ambigüedad

Función, límites, actores, datos/identidad, ciclo de vida, errores, accesibilidad,
seguridad, integración y aceptación están definidos. La única decisión visual
material consultada es Q-002. Preparar candidato, harness y referencias persistidas
son tareas futuras, no pruebas ejecutadas ni preguntas de producto.

## Orden del PO

Completar SDD hasta Analyze. Sin implementación, tests/build, conexión SQL ni
despliegue en esta etapa. Los scripts ejecutables de Spec-Kit se sustituyen por
resolución documental de rutas y lectura de sus plantillas; no se alteran sus
archivos oficiales. La selección de feature no representa aprobación.
