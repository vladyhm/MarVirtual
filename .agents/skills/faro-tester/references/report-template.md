# Plantilla de reporte consolidado QA por bloque

Copia esta plantilla solo después de una solicitud de validación. Sustituye los campos; usa «No aplica» con justificación cuando corresponda. Los estados de esta plantilla no constituyen un dictamen por sí mismos.

```markdown
# Reporte QA — SPEC NNN / B-SPEC-NNN

## 1. Identificación del SPEC
SPEC, nombre y ruta de spec.md:
Versión de Constitution consultada:

## 2. Tarea y alcance autorizado
Bloque funcional y Tasks relacionadas:
Funcionalidad, alcance y aprobación SPEC/Plan/Tasks aplicable:
Operaciones con efectos secundarios autorizadas, si existen:

## 3. Fecha y contexto de ejecución
Inicio/fin con offset y zona horaria:
Repositorio, rama, HEAD y estado local:
Versiones de herramientas, ambiente y dispositivo relevante:
Huellas de archivos evaluados al inicio/final y cambios simultáneos:

## 4. Requisito
Identificador y fuente del requisito aprobado:

## 5. Criterios de aceptación / matriz de cobertura
| Caso | Requisito/bloque | Resultado esperado | Estado | Ejecutado por/fuente | Fecha/zona | Evidencia | Limitaciones |
|---|---|---|---|---|---|---|---|

## 6. Componentes evaluados
Módulos, capas y dependencias dentro del alcance:

## 7. Archivos inspeccionados
Rutas y referencias de líneas/versiones pertinentes:

## 8. Tipo y plan de pruebas
Estática / compilación / unitaria / integración / contrato / manual:
Casos positivos, negativos y límites pertinentes:

## 9. Comandos ejecutados
| Directorio | Comando saneado | Inicio/fin | Código de salida | Evidencia |
|---|---|---|---|---|
Separa comandos propuestos o no ejecutados de los realmente ejecutados.

## 10. Resultado esperado
Comportamiento verificable por caso:

## 11. Resultado obtenido
Observación real por caso; identifica lo que no se ejecutó:

## 12. Evidencias
Archivos saneados, referencias de versión y fecha:
Origen: ejecución del agente / evidencia histórica / confirmación del usuario:
Confirmación manual explícita y dispositivo, cuando aplique:

## 13. Errores y defectos
| ID `DEF-{SPEC}-###` | Severidad | Bloque/requisito | Pasos de reproducción | Esperado / obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
No mostrar secretos, tokens, fotos biométricas ni datos personales.
Identifica fuente por caso como `TESTER`, `DEVELOPMENT` o `PO_MANUAL`.
Evidencia PO_MANUAL no es PASS independiente de Tester. Cada caso conserva
fecha, evidencia, limitaciones y resultados previos.

## 14. Pruebas pendientes y bloqueos
Prueba, motivo, dependencia o variables faltantes (solo nombres):
Pruebas físicas: dispositivo, precondiciones, pasos y resultado esperado:
Intervención/ autorización pendiente:

## 15. Estado QA
PASS / FAIL / PARTIAL / BLOCKED:
Justificación, cobertura real y límites del dictamen:
Conserva fallos y bloqueos por caso aunque exista un estado consolidado.

## 16. Recomendaciones para el implementador
Cambios recomendados con trazabilidad; no realizados por Tester:

## 17. Siguientes pasos y responsable
| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| acción concreta posterior; usar «Ninguno — Bloque listo para solicitar cierre» si aplica | Development / Tester / Product Owner / externo | listo / pendiente / bloqueado | sí/no y acción exacta |
```
