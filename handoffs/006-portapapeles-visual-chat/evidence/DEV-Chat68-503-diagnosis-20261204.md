# Diagnóstico de las 13 respuestas HTTP 503 — Chat68 fix04

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Responsable:** Developer  
**Alcance:** únicamente diagnosticar los 13 fallos del retest Chat68 en el candidato fix04. No se modificaron API, SQL, datos, secretos, túnel ni producción.

## Evidencia verificada

- Candidato observado por Tester: SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`.
- Retest diagnóstico aislado por Angular/Edge headless, sesión QA en memoria y fixture read-only: `DEV-Chat68-503-diagnostic-r2-20261204.json`; 13/13 peticiones observadas, 13 HTTP 503 `ACCESS_DATA_UNAVAILABLE`, `X-Faro-Agent-Calls=0`, Verify del fixture PASS antes y después, login/logout HTTP 200. No se retuvieron datos reales ni secretos.
- Casos fallidos conservados como FAIL: `11, 16, 17, 18, 20, 21, 22, 25, 26, 36, 37, 38, 65`.
- Comparación de fuente activa fix04 descargada desde DEV vs `D:\Proyectos\API_dev`: sin diferencias en `RagMarVirtualController.cs` (`D39CC9D54F556F45FA6B4FE9067D9B3A5876960D3A39076847228B5336325976`). El controlador registra el número de error SQL en la rama que devuelve `ACCESS_DATA_UNAVAILABLE`; la API no incluye ese número ni Request ID en la respuesta.
- Lectura autorizada del runbook `Estado`: Swagger responde en Mantarraya DEV (`192.168.3.182`). Desde el proceso Windows, `127.0.0.1:15009` y `:11433` no aceptan conexiones. Por tanto, no fue posible ejecutar el procedimiento directamente desde aquí ni leer la excepción SQL exacta.

## Dictamen técnico

El 503 es producido por la rama de excepción SQL de Mantarraya, no por Foundry ni por la capa de red del navegador. La causa raíz dentro de SQL **no está determinada**: no hay `SqlErrorNumber`, procedimiento/línea ni correlación disponible en la captura HTTP. No se cambia código a ciegas ni se añade una regresión especulativa; primero debe identificarse la excepción concreta. Esta evidencia no elimina ni convierte en PASS los 13 FAIL originales.

## Desbloqueo concreto

Responsable: quien tenga Docker CLI en la Mac de Mantarraya DEV. Consultar los logs del contenedor para la ventana del retest (17:58–18:01 UTC del 2026-12-04), filtrando únicamente el mensaje que ya contiene el número SQL:

```sh
docker logs --since 2026-12-04T17:58:00Z --timestamps mantarraya-dev 2>&1 | grep -F 'RAG-MarVirtual SQL operation failed.' | tail -n 30
```

Devolver sólo esas líneas del mensaje, con hora UTC y `SqlErrorNumber`; omitir cualquier línea ajena al filtro. No hay que cambiar configuración, reiniciar servicios ni enviar credenciales. Con el número/procedimiento/línea se podrá reproducir el caso sintético en `MarVirtualDb_Dev`, implementar una corrección específica, añadir regresión y volver a ejecutar estos 13 casos.

## Resultado por caso

| Caso | Resultado | HTTP | Hallazgo |
|---:|---|---:|---|
| 11 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 16 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 17 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 18 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 20 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 21 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 22 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 25 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 26 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 36 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 37 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 38 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |
| 65 | FAIL | 503 | Error SQL; causa raíz pendiente de número/procedimiento |

`T073`, smoke completo y cierre no se ejecutaron.
