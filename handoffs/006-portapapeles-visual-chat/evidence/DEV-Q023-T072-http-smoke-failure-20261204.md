# Q023 T072 — diagnóstico de integración HTTP (fallo)

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Candidata probada:** r4, SHA del paquete `86BE07CFDD4673FEF80D883F009A62D3A046BA08E955944967EA797C8049BDA0`; OCI `sha256:dc095a52cd28f53b458fc32a3ca46ae8dad6263e342ffd6d19f4b91d6ea080d8`.  
**Tipo de prueba:** smoke real API DEV autenticado; evidencia saneada, sin token, credenciales, correo, IDs ni filas SQL.

## Reintento de diagnóstico de acceso — 2026-12-04 13:23:32 UTC

Se intentó llegar a la Mac por el runbook autorizado (`Estado`, `MacIP=192.168.3.182`): SSH devolvió `Permission denied`, código 255. En el runner Windows `127.0.0.1:15009=False`, `:11433=False`; no se encontró Docker CLI local. Por ello no se pudo enviar una nueva consulta sintética ni acceder al log; no hay hora/correlation ID de reproducción en este intento, no se ejecutó consulta y no se cambió SSH, túnel, permisos, API o producción.

## Resultados observados

| Grupo | Resultado | Evidencia observada |
|---|---|---|
| Login QA ELFARO | PASS | `POST /api/Auth/login` devolvió HTTP 200; credenciales sólo se leyeron en memoria desde el canal autorizado y no se registraron. |
| Catálogo general directo | PASS | `Dame las aplicaciones`: HTTP 200, listado esperado del fixture, `X-Faro-Agent-Calls: 0`. |
| Relaciones en chat | FAIL | Cinco peticiones relacionales sintéticas/authenticadas terminaron con HTTP 500 y cuerpo/headers vacíos. Casos: aplicación→roles; usuario+aplicación→roles; aplicación→pantallas; aplicación→usuarios habilitados; compañía→usuarios habilitados por aplicaciones. No es posible inferir intención, contador Foundry ni excepción a partir de la respuesta. |
| Procedimiento y datos | PASS acotado | Una comprobación read-only independiente de `Chat_AssertFaroAdmin` y `Chat_ExploreAccess` confirmó que el principal autorizado ejecuta la relación APPLICATION_ROLE LTR y obtiene el rol y aplicación sintéticos esperados. No se imprimieron ni guardaron IDs o contenido real. |
| Salud/contrato | PASS acotado | Tras desplegar r4, Swagger HTTP 200 e incluye `/api/RAG-MarVirtual/chat`; verificación posterior de fixture `Verify` PASS. |

## Conclusión y bloqueo

El fallo está en la ruta HTTP de chat para relaciones o en su presentación/guardado; el listado global pasa y el procedimiento directo retorna datos. La evidencia disponible no contiene la excepción del servidor, por lo que no justifica un arreglo especulativo ni otro despliegue. T071 y las suites de código pasan, pero **T072=FAIL**, `READY_FOR_QA=NO` y T073 no inicia.

**Requisito mínimo para continuar:** el operador con acceso a la Mac lee únicamente las últimas líneas de error del contenedor en el momento de reproducir una sola consulta sintética. Comando read-only, sin credenciales ni cambio de servicios:

```sh
/Applications/Docker.app/Contents/Resources/bin/docker logs --since 10m mantarraya-dev 2>&1 | grep -Ei 'Unhandled|Exception|SqlException|RagMarVirtual|error' | tail -30
```

Revisar/omitir valores sensibles antes de devolver las líneas. Responsable: operador de Mantarraya DEV con acceso Docker en la Mac. Casos bloqueados: las 19 direcciones de relación y 11 explicaciones integradas de T072; por dependencia, toda matriz Angular T073. No se pide credencial ni cambio SSH/infraestructura. El túnel/SSH no estuvo accesible desde este proceso en la comprobación local posterior (`15009=False`, `11433=False`, `Traer` rechazado); no se reinició ni modificó.

## Acciones seguras ya realizadas

- No se modificó API/SQL tras detectar el 500; no se reinició el contenedor ni túnel.
- T068 fue previamente aplicado en SQL DEV y verificado; procedimiento hash `B268FB24515FD5F83390A0683161CC96F789010F3DB081ACF8FB002FFF0FAC54`, marker Q023=1 y firma de parámetros sin cambio. Fixture existente verificado; no se cargaron datos en este pase.
- No se activó reversión. La reversión sigue siendo manual y sujeta a la guarda de hash documentada por Development.
