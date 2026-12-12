# T016 — conteo agregado de residuo en ventana del setup

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Alcance:** una preflight autenticada y consulta agregada SQL de solo lectura. Sin IDs, cuerpos de mensajes, setup, API, cambio de permisos o reset.

## Ejecución y resultado

- El runner oficial leyó el alias probado `DB-DEV` con el Secret-reader; contraseña solo en `SQLCMDPASSWORD` del proceso hijo `sqlcmd.exe`.
- Preflight de esta ejecución: **PASS** para `MarVirtualDb_Dev` / `marvirtual_dev`. Identidad de actor resuelta: A-CHAT asociado a ELFARO activo.
- La ventana cubrió lifecycle `APPLICATION_REGISTRATION` en estados `OPEN` o `EXPIRED`, creado entre seis horas antes y seis horas después del `SYSUTCDATETIME()-3 días` usado como base temporal por el setup T016 fallido.
- El resultado allowlisted contuvo solo conteos: lifecycle `0`, conversaciones `0`, mensajes `0`, vistas `0`, operaciones `0` y aplicaciones con prefijo T016 `0`.
- Interpretación acotada: **no queda fixture parcial de T016 en la ventana examinada**. No se extrajeron IDs ni contenido; no se ejecutó cancelación/reset ni se cambió ningún dato.

## Parser y confiabilidad

Dos ejecuciones anteriores de la misma consulta no produjeron conteos observables por errores del parser; no se usan para concluir estado. El parser se aisló como función pura y pasó pruebas offline: marcador exacto de seis ceros, valores no cero, y rechazo de etiquetas extras o faltantes (2/2). Después de esa validación se ejecutó una única consulta de recuperación, cuyo resultado es el consignado arriba. No se conservó ni imprimió salida cruda de SQL.

| Comprobación | Resultado |
|---|---|
| `node --check` del runner y parser | PASS |
| Pruebas focales del parser | 2/2 PASS |
| Preflight SQL | PASS |
| Conteos de lifecycle/conversación/mensaje/vista/operación/aplicación | 0 / 0 / 0 / 0 / 0 / 0 |
| Mutación, setup, API, permisos y reset | NOT_RUN |

No se ejecutaron otras consultas SQL, endpoints, setup, llamadas API, QA, smoke, despliegue, commit ni push.
