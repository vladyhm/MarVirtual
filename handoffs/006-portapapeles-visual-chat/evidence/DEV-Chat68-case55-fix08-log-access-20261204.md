# Diagnóstico de acceso a logs — SPEC006 / Chat68 caso 55 / fix08

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Responsable:** Developer  
**Caso:** 55, `TEST-006-047`  
**Estado:** `BLOCKED` para identificar la causa raíz; el dictamen funcional conserva `FAIL`.

## Consulta realizada

- Fuente del fallo: `evidence/TESTER-Chat68-case55-fix08-summary-20261204.json`, tres intentos HTTP 503 entre `2026-12-04T22:26:58.684Z` y `2026-12-04T22:29:01.632Z`; `X-Faro-Agent-Calls=0`, sin respuesta visible ni referencias estructuradas, correlation ID `NO_DISPONIBLE`.
- Ejecuté `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Estado` en el contexto Windows actual. Resultado: detectó la Mac `192.168.3.182`; `Mantarraya DEV: Swagger responde en la Mac`; exit code `0`.
- El archivo de identidad del runbook está presente en el entorno actual. No se mostraron ni leyeron credenciales.
- `docker.exe` no está disponible localmente.
- Inspección de solo lectura de `mantarraya-dev-ssh.sh`: la llave restringida acepta `status`, `pull`, `stage` y `deploy`. No expone una acción de lectura de logs. No ejecuté SSH directo, `docker exec`, ni cambié el wrapper, credenciales, permisos o infraestructura.

## Conclusión y bloqueo exacto

El API DEV y Swagger son accesibles mediante el runbook, pero este canal no permite leer `docker logs` y no hay Docker CLI local. Por tanto, no es posible identificar la excepción que originó el HTTP 503 desde este contexto. El estado sano de Swagger no explica ni invalida el fallo funcional. No atribuyo causa sin la excepción real.

La vía mínima, sin cambios de SSH/permisos, es que el operador que ya tiene Terminal y Docker en la Mac entregue las líneas saneadas del contenedor para la ventana indicada. El Product Owner indicó previamente que puede ejecutar comandos Docker desde esa Terminal; el runbook sólo identifica el usuario de sistema `snivper`, no identifica una persona física distinta.

Comando read-only sugerido en la Terminal Mac:

```sh
docker logs --since 2026-12-04T22:26:50Z --until 2026-12-04T22:29:10Z --timestamps mantarraya-dev 2>&1 | grep -E 'fail:|crit:|Unhandled|Exception|RAG-MarVirtual.*(failed|error)|Request finished' | tail -n 80
```

Antes de compartir, revisar la salida y omitir cualquier token, secreto o dato personal que aparezca. No hace falta ID de correlación adicional ni una nueva ejecución de Tester.

## Límites y siguiente paso

- No se cambió API, SQL/SP, fixture, datos, permisos, secretos, configuración, SSH, contenedor ni producción.
- No se ejecutó build, regresión, corrección ni despliegue: la excepción de origen no está disponible.
- Caso 55 permanece `FAIL`; QA no puede retestear hasta disponer de causa corregida y candidato identificado.
- Siguiente responsable técnico: Developer, al recibir las líneas saneadas; después de una corrección autorizada dentro del mismo alcance, entrega evidencia y candidato a Coordinator para el retest focal de Tester.
