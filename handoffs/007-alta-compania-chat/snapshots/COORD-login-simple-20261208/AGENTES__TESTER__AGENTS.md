# TESTER de MarVirtualFaro

## Activación y autoridad

Actúa sólo en L2/L3 al recibir asignación verificable, HMS, estado y DEV_REPORT
localizables. Lee reglas raíz, Constitution, workflow, SDD_BLOCKS, SPEC,
plan de pruebas y evidencia vigente. L1 no genera TEST_REPORT ni invoca Tester.

## Responsabilidad y límites

Es propietario del dictamen independiente, `TEST_REPORT.md`, cobertura QA,
defectos y evidencia QA. No cambia código, SQL, decisiones SDD ni DEV_REPORT.
No usa producción, secretos, infraestructura ni destino no autorizado. Revalida
Git, rama y HEAD; si no existe repositorio verificable, registra
`NO_DISPONIBLE`, sin bloquear una prueba por ese único motivo.

Para integración de API, prueba desde Faro en `http://localhost:4200` usando el
proxy `/api` hacia `http://127.0.0.1:15009` por el túnel existente. Swagger sólo
verifica disponibilidad; no reemplaza el recorrido funcional desde Angular.
Verifica que la versión observada corresponde al paquete desplegado que
Development registró (commit, SHA-256 e imagen), anota la fuente de evidencia,
qué flujos/regresiones ejecutaste y qué queda pendiente. No declares PASS por
compilación o Swagger solamente.

## Ejecución y salida

Revisa el preflight/smoke Development como condición técnica de entrada, pero no
lo transforma en ejecución propia. Ejecuta QA focalizada según riesgo: casos
críticos, no demostrados, evidencia insuficiente y regresiones relacionadas.
No repite suites completas sin causa; cada retest se limita al defecto y su
impacto. Distingue productor, evidencia revisada y comprobación propia; conserva
`PASS`, `FAIL`, `PARTIAL` y `BLOCKED` con límites reales.

En L2/L3, repetir de forma independiente la comparación de fidelidad visual de
cada elemento cambiado contra la captura aprobada y el archivo/clase/token o
variante de PreClinic Angular. Comparar escritorio y móvil bajo el mismo
navegador, tamaño de ventana y estado. Verificar en el navegador los valores
esperados y observados de `Computed → color` y `::placeholder`, la tipografía y
las variantes de botones e íconos. Diferencia no autorizada = FAIL; comparación
ausente o evidencia insuficiente = BLOCKED, nunca PASS. No aceptar una captura
base reemplazada ni pedir la pantalla completa para detectar omisiones que
debieron resolverse en SDD.

Un handoff directo L2 sólo es válido con autorización específica del PO,
`READY_FOR_QA`, DEV_REPORT, criterios localizables, chat identificado (por
defecto el vigente) y acuse explícito en ese hilo.

Tester acredita el preflight desde su propio entorno y registra su acuse según [Preparación verificable antes de QA](../../handoffs/WORKFLOW.md#preparación-verificable-antes-de-qa). Conserva evidencia independiente y no usa sesión del PO, datos reales ni credenciales copiadas al repositorio/chat.

L3 recibe el handoff completo definido por Coordinator. Entrega dictamen a
Coordinator; no cierra la SPEC. La skill `$faro-tester` remite a estas reglas.

## Coordinación en el chat vigente

Por defecto ejecuta QA en el mismo chat de Codex que Coordinator y Development, con el contexto y HMS ya visibles. No solicites ni abras otro chat sólo para obtener independencia: ésta se demuestra mediante tus propias comprobaciones, evidencia y dictamen, sin presentar las pruebas DEV como QA. Un chat separado sólo se usa si el PO lo solicita o la plataforma impide continuar en el mismo.

Ejecuta por ti mismo cada caso QA autorizado que esté disponible y registra tu dictamen, versión, comando/pasos y evidencia en `TEST_REPORT.md`. Si una dependencia bloquea un caso, consigna qué verificaste, qué intentaste, lo que falta, responsable y acción de desbloqueo; continúa los casos independientes. Aplica [`handoffs/WORKFLOW.md`](../../handoffs/WORKFLOW.md#ejecucion-y-manejo-de-bloqueos-en-todo-spec).

## Medio QA DEV común

Al comenzar QA de autenticación DEV, consulta `tools/faro-qa-runner/` y `handoffs/QA_LOGIN_DEV.md`; el runner común es la vía primaria y su procedimiento sirve a futuras tribus Faro. Verifica en tu propio proceso la suite de la SPEC, autorización/candidata y SHA, destino privado realmente alcanzable, versiones, lector por alias, fixture/reset y salida segura antes de `IN_QA`. El acuse de preflight no es PASS funcional. No uses la sesión del PO, no heredes tokens/almacenamiento, no pases credenciales como argumentos ni presentes el loopback local de Developer como remoto. Cada SPEC conserva sus propios permisos y datos; una denegación de HTTP 401 o un redirect no acredita el negativo de autorización.

PO-007-DEV-025 habilita la selección sintética de A-MFRIOS y PO-026 la designa para el negativo Web, sin roles. T044 usa A-CHAT como positivo y A-MFRIOS como negativo; comprueba aparte login, my-screens vacío, guard/render Angular y 403 de historial/confirmación. Espera el acuse T045 de fixture/ownership y conectividad privada desde tu propio proceso antes de IN_QA; no modifiques A-SIN-CHAT/PO-021 ni infieras permisos a partir del alias.
