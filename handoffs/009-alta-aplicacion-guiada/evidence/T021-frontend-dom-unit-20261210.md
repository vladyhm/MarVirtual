# T021 residual — verificación focal Angular DOM/unit

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** `PARTIAL`: suite focal Angular `PASS` 41/41 en el único intento tras liberación de memoria; aspectos de accesibilidad manual y foco/teclado Application siguen `NOT_RUN`. Sin cambios de código, UI, CSS, harness o pruebas.

## Alcance y cobertura existente

| Criterio | Evidencia existente | Resultado de este encargo |
|---|---|---|
| Alta y estado del panel Application | `access-admin-page.spec.ts:937–1015` (`SPEC009 T022`) activa alta sintética, verifica `Capturando aplicación`, captura Nombre/Código, transición READY/resumen y cancelación | PASS, ejecutado como parte de 41/41 |
| Timeline en panel lateral y mensajes no duplicados | `:958–1000` confirma preguntas/respuestas en `.ai-chat`, timeline de datos en panel, ausencia de `.ai-msg` lateral y ausencia de preguntas/resumen duplicados | PASS, assertions DOM de T022 |
| Nombres/labels, headings, live region y feedback | `access-admin-page.html:105,149,153,168,172,181` define label dinámico del `aside`, `h2`, `aria-label` del timeline, `aria-live="polite"`, resumen `h3`, `role=alert` y `role=status` | Fuente/template PASS por inspección; T022 localiza timeline mediante su `aria-label`; no contiene aserciones directas para heading, live-region, rol/label del aside |
| Teclado/foco de Application | `access-admin-page.spec.ts:1392–1420` verifica foco/desplazamiento solo para Company (`SPEC008 T019`); prueba de teclado `:702` corresponde a SPEC006 | NOT_RUN para Application |
| Lector de pantalla, orden real de tabulación y contraste computado | No cubiertos por la suite DOM existente | NOT_RUN; requieren navegador/lector/medición visual, excluidos en este encargo |
| Responsive visual/móvil | T021 móvil ya tiene PASS previo | No repetido según instrucción |

## Ejecución

1. Intentos previos antes de liberar memoria: suite focal abortó por heap OOM (3/41 antes del worker inesperado); el filtro T022 abortó por OOM antes de ejecutar. Son resultados históricos y no se atribuyen PASS.
2. Después de que el PO liberó memoria se ejecutó exactamente una vez `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts`.
   - Exit 0; `Test Files 1 passed (1)`, `Tests 41 passed (41)`, duración reportada 3.60 s. Angular compiló.
   - Se observaron warnings `@import` anidado en SCSS PreClinic (`:16,1220`); no impidieron las 41 pruebas y no se editaron.

La suite final acredita los comportamientos DOM cubiertos por la spec focal. No se volvió a correr con otra configuración.

## Diagnóstico read-only del ejecutor

- En esta revisión posterior no quedó proceso Node de tests en ejecución. El proceso PowerShell de inspección tenía working set aproximado de 84 MiB; no es el worker que terminó por OOM.
- Node de diagnóstico reporta `NODE_OPTIONS` vacío y heap V8 disponible de `4,496,293,888` bytes (~4.19 GiB); no se encontró una opción de heap reducida explícita en el entorno visible.
- La lectura .NET de memoria del host reportó `MemoryLoadBytes=14,526,015,897`, `HighMemoryLoadThresholdBytes=15,201,644,544` (~95.6% del umbral), `TotalAvailableMemoryBytes=16,890,716,160`. El contador Windows `\Memory\Available MBytes` no estuvo disponible y no se pudo consultar el límite de memoria de job del worker fallido; por tanto el límite físico/job exacto al momento de OOM no es verificable.
- `angular.json` configura `@angular/build:unit-test` con runner `vitest` y únicamente `tsConfig`; no define `runner-config`, pool ni trabajadores. Este diagnóstico queda como antecedente: el test final pasó tras liberación de memoria.
- No se modificó configuración ni se ejecutó de nuevo la suite después del resultado 41/41.

## Límites

No hubo navegador/QA, login, API, SQL, fixtures, smoke, captura responsive ni cambio de source. Las assertions DOM existentes T022 sí se ejecutaron en la suite focal `41/41 PASS`. T021 sigue `PARTIAL`: la revisión estática confirma atributos, mientras las comprobaciones manuales marcadas `NOT_RUN` quedan pendientes de la comprobación visual/accesible independiente correspondiente.

Para cerrar los puntos manuales cuando el gate de navegador/candidata lo permita: abrir la vista con la captura sintética T021, recorrer con Tab desde `+` por el campo actual, acciones Guardar/Cancelar, y comprobar foco visible y orden; con NVDA/lector de pantalla escuchar el nombre del panel, heading y anuncios al cambiar Nombre/Código/error; medir contraste de textos/estados/foco renderizados con herramienta WCAG. No ejecutar Guardar ni repetir el flujo móvil ya PASS.

## Hashes

- `access-admin-page.spec.ts`: `3D641475A0BCFFD283427F57DD96D0C60AD4FB1092EF9A4CD61E6AA6FE860A19`.
- `access-admin-page.html`: `E2CBC72ADD787E5FFED81D65C6A05E52B85C8B63872E31AA8E63784D9A86BCB1`.
- `specs/009-alta-aplicacion-guiada/tasks.md`: `7BBA28B03972F14F54AB5CF751A79F44C523C5A8DBA57218BE17EAAA63021D50`.
