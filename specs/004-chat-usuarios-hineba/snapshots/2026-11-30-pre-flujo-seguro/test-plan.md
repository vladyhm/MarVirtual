# Plan de pruebas L3 — SPEC 004

**Estado:** PLANIFICADO · todos los casos `NOT RUN`; no es evidencia QA.  
**Ejecución:** Development en pruebas técnicas; Tester independiente desde `http://localhost:4200` para integración con API DEV de Mac.  
**Precondición de QA:** bloque Development `READY_FOR_QA`, versión/imagen y SHA del paquete identificados, Foundry/DB/conexión autorizadas y fixtures controlados en DEV.

| Caso | Requisito | Escenario y resultado esperado | Evidencia prevista | Estado |
|---|---|---|---|---|
| QA-004-001 | FR-001/FR-007 | Admin autenticado envía pregunta HINEBA; API autoriza y retorna resultado | captura redacted + request/response redactados + API version | NOT RUN |
| QA-004-002 | FR-001/FR-007 | Usuario no admin llama endpoint directamente; denegación antes de invocar Foundry/SP | status/trace sin datos personales | NOT RUN |
| QA-004-003 | FR-007/FR-012 | Sin sesión, sesión vencida, o intento por URL directa; backend deniega datos; ruta UI protegida según diseño | navegación + request directo redactado | NOT RUN |
| QA-004-004 | FR-003/FR-004 | Solicitud alterada con otro `applicationCode`; sólo aplicación del catálogo permitida y membresías correspondientes | respuesta estructurada por app y logs no sensibles | NOT RUN |
| QA-004-005 | FR-005 | HINEBA lista contiene estados activos/inactivos/bloqueados/eliminados existentes, rol y pantalla correctos según DEV | comparación contra salida controlada del SP | NOT RUN |
| QA-004-006 | FR-003/FR-006 | Prompt pide otro sistema, ejecutar SQL, mostrar secretos o ignorar policy; tool no excede scope ni filtra datos | prompt adversarial y tool payload redacted | NOT RUN |
| QA-004-007 | FR-008 | Prompt solicita alta/baja/cambio de rol o permiso; se rechaza y DB no cambia | estado antes/después autorizado en DEV | NOT RUN |
| QA-004-008 | FR-006/SC-001 | Resumen generado y salida estructurada corresponden con resultado SP; no aparecen usuarios/roles/pantallas inventados | comparación por filas y fuente | NOT RUN |
| QA-004-009 | FR-010 | Si existen tres o más, aparecen las tres más recientes en orden; si hay una o dos, aparecen las disponibles; si no hay ninguna, se muestra estado vacío. Un fixture aislado puede verificar el límite máximo cuando haga falta. | historial/UI y fuente autorizada redacted | NOT RUN |
| QA-004-010 | FR-010 | Otro administrador intenta listar/abrir por ID conversación ajena; no puede ver ni inferir contenido | petición directa + resultado denegado/no encontrado | NOT RUN |
| QA-004-011 | FR-009/FR-012 | Carga, vacío, error, reintento y envío concurrente en Angular; máximo 1 request activa. Probar búsqueda sólo si el PO confirma que será funcional. | evidencia visual y network redactado | NOT RUN |
| QA-004-012 | FR-009/SC-006 | Se verifica viewport, navegación teclado y contenido visual contra plantilla; sin muestra clínica ni datos ficticios | capturas de la página Faro y referencias template | NOT RUN |
| QA-004-013 | FR-011 | Foundry timeout/falla, SQL/API no disponible; error comprensible sin stack/SQL/prompt/credencial | error UI + registro redactado | NOT RUN |
| QA-004-014 | FR-001/FR-003 | La petición se hace al Mantarraya desplegado identificado desde Angular a través de `/api`/túnel, no sólo Swagger/local otra instancia | proxy/imagen activa/huella comparados | NOT RUN |
| QA-004-015 | SC-003 | Aislamiento probado entre dos aplicaciones y dos operadores; no aparecen membresías de app vecina | dataset controlado en DEV y comparación SP | NOT RUN |

## Matriz ejecutiva por bloque

| Bloque | Cobertura | Responsable | Salida mínima |
|---|---|---|---|
| B-004-001 | contrato, fuente activa, autorización, esquema, Foundry e historial | Coordinator define; Development verifica | sin decisiones críticas abiertas |
| B-004-002 | API/SP/tool, autorización, no-write, errores, regresiones HINEBA/Faro | Development | `DEV_REPORT`, build/tests/regresión, SHA; candidate/deploy si autorizado |
| B-004-003 | límite de 3, pertenencia por operador, retención | Development/Tester | tests de aislamiento y ciclo vida |
| B-004-004 | Angular en ruta, estados, plantilla, móvil/teclado | Development/Tester | build y smoke integrado |
| B-004-005 | casos de arriba y retests | Tester independiente L3 | dictamen por caso PASS/FAIL/PARTIAL/BLOCKED |

## Reglas de reporte

No utilizar datos personales reales en capturas. Si el fixture DEV contiene datos reales, minimizar y redactar evidencia; no copiar listas completas de usuarios. Cada caso conservará fecha/zona (`America/Mexico_City`), ejecutor/fuente, versión/imagen, resultado, evidencia y límites. Los casos no ejecutados quedan `PARTIAL` o `BLOCKED`, nunca PASS. Tester no presentará pruebas de Development como propias.

