# Reporte Development — plantilla MarVirtualFaro

- SPEC / bloque / Tasks / ejecución:
- Nivel:
- Autor, fecha y zona:
- Autorización, alcance, destino y límites:
- HMS: rutas/IDs recuperables; no copiar artefactos completos.
- Archivos modificados e historial:
- API compartida (si aplica): estado Git/commit en `D:\Proyectos\API_dev` o
  `NO_DISPONIBLE`; snapshot activo de Mac traído a carpeta separada; comparación
  y correspondencia validada para Auth, `Utilerias` y `Hineba.AlphaInventory`.
- Paquete DEV (si aplica): ruta del paquete y SHA-256; salida de `Preparar`;
  autorización de despliegue; resultado de `Enviar`; versión/imagen que quedó
  activa y verificación Swagger. Si no hubo despliegue, indicar explícitamente
  `NO_DESPLEGADO` y por qué.
- Telemetría verificable: `NO_DISPONIBLE` si no existe fuente real.

## Handoff de candidato y preflight

- Candidato exacto accesible (commit/build/SHA, URL o artefacto):
- Canal autorizado de cuentas comunicado (identificador del canal, nunca
  contraseña/token):
- Datos sintéticos y procedimiento repetible de preparación/reinicio:
- Referencias visuales aprobadas entregadas/accesibles:
- Smoke breve ejecutado sobre el mismo candidato y evidencia:
- Bloqueos que impiden ejecutar casos, responsables y acción correctiva:

Este handoff no acredita el acuse de Tester ni convierte el preflight en PASS.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Build | | |
| Unit tests | | |
| Integration tests | | |
| SQL contract | | |
| Smoke test | | |
| Regresión relevante HINEBA y Faro (si cambia API) | | |
| Imagen candidata/paquete DEV y versión activa (si cambia API) | | |
| Fixture/rollback | | |

- Criterios cubiertos y evidencia por criterio:
- Defectos, bloqueos, límites y `NA` justificados:
- Estado propuesto: `DEV_VERIFIED` (L1) / `READY_FOR_QA` (L2/L3) / `IN_DEVELOPMENT` / `BLOCKED`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|

Plantilla sin resultados. `DEV_VERIFIED` no es QA y no habilita cierre automático.
