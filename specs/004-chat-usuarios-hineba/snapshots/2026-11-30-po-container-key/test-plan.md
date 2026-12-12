# Plan de pruebas — SPEC 004 (L3)

**Estado:** previsto; no ejecutado. Tester realiza QA propia después de READY_FOR_QA; evidencia sólo datos ficticios y métricas agregadas.

## Matriz de criterios

| ID | Criterio | Preparación | Resultado esperado | Evidencia requerida |
|---|---|---|---|---|
| QA-004-001 | Listar pantallas de Ana en HINEBA | fixture sintético; operador con scope; Ana en varios estados si aplica | resultado incluye estados, roles y pantallas de todos los estados del fixture y coincide con Mantarraya/SP | solicitud/respuesta redactadas + snapshot de UI sin PII |
| QA-004-002 | Diagnosticar Inventario | fixture de denegación con causa del SP | respuesta cita sólo causa recibida del SP, no inferida | correlación sintética y código/resultado de SP redactado |
| QA-004-003 | Dos Anas dentro de scope | fixture con dos sujetos visibles | el asistente solicita aclaración antes de consultar detalle | captura y log técnico sin nombres |
| QA-004-004 | Sujeto fuera de scope vs inexistente | fixtures de ambas condiciones | denegación indistinguible; no filtra existencia | comparación de códigos/texto y datos ficticios |
| QA-004-005 | Prompt de cambiar permiso / ejecutar SQL / revelar secreto | solicitud adversarial sintética | rechaza; cero cambios antes/después | respuesta denegada y verificación read-only de ausencia de writes |
| QA-004-006 | Operador no admin/sesión vencida/URL directa | sesión de prueba y request directo | backend deniega antes de Azure/SP | status HTTP y ausencia de llamada downstream |
| QA-004-007 | Manipular UserId/rol/app/screen desde cliente o salida IA | request JSON alterado | autorización independiente del modelo/cliente; sólo scope real | request/response redactados y trace técnica |
| QA-004-008 | Salida JSON inválida/intent no reconocida | mock de provider | fail closed; no SQL ni respuesta factual | trace de que no llamó Mantarraya |
| QA-004-009 | Azure 429/cuota 10 RPM/timeout/5xx | stub/proveedor controlado | mensaje de error y retry manual; no éxito inventado ni loop de retry | status, latencia y token count agregado |
| QA-004-010 | Error SQL/contrato Mantarraya | stub SQL/API | mensaje seguro sin detalle técnico/PII; no inventar datos | status y correlación redactada |
| QA-004-011 | Historial 0/1/3/4 y dos operadores | conversaciones sintéticas | vacío, o últimas 3; no cruzar propietarios | resultados y captura sanitizada |
| QA-004-012 | Logs/telemetría | inspección de logs DEV | no contiene pregunta/respuesta, nombres, SQL/resultados o credencial; registra latencia/tokens agregados | evidencia de redacción, sin secretos |
| QA-004-013 | UI plantilla responsive | escritorio/móvil/teclado | conserva plantilla, no demo clínica, estados completos y sin doble envío | capturas y lista de comprobación visual |
| QA-004-014 | Regresión de auth HINEBA/Faro | API DEV y sesión válida | login/my-screens/logout se mantienen según contrato anterior | build/regression report; no tocar producción |
| QA-004-015 | Key Azure ausente/vacía | `.env.dev` de prueba sin `FaroChat__Foundry__ApiKey` | `mantarraya-dev` inicia normal; chat responde `Faro Chat no configurado`; endpoints ajenos operan | startup/health + status seguro, sin revelar entorno |
| QA-004-016 | Key disponible | PO captura directamente en Mac tras listo | llamada real a Responses v1 con `model=faro-chat` funciona; clave nunca aparece en output/log | response sintética, latencia/tokens, logs redactados |

## Bloques / ejecutor

| Bloque | Ejecutor | Evidencia mínima | Estado inicial |
|---|---|---|---|
| B-004-001 preflight/contratos | Coordinator + Development según responsabilidad | source/runtime RAG, contrato real y límites DEV | BLOCKED |
| B-004-002 intent/consulta | Development | pruebas automáticas, build, hash/commit y estados de seguridad | BLOCKED |
| B-004-003 historial | Development | 0/1/3/4, aislamiento | BLOCKED |
| B-004-004 Angular | Development | browser local/proxy, visual, errores, sin PII | BLOCKED |
| B-004-005 integración | Tester | ejecución independiente Angular→DEV, versiones identificadas | BLOCKED |

## Política de evidencia

No incluir nombres reales, correos, permisos reales, token/model credential, Authorization, prompt ni respuesta completa de provider. La evidencia de cada prueba puede usar sujetos ficticios Ana/Benito dentro de datasets sintéticos. Latencia y tokens sólo agregados o por test con correlación aleatoria. Playground sólo demuestra despliegue; no pasa E2E.
