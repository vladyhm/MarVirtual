# Matriz de pruebas — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Nivel:** L3. **Estado:** diseño de prueba; 24 casos obligatorios conservados. Los valores Preflight originales de las filas describen la preparación al diseñar la matriz; no son el estado vigente. Ejecuciones reales y candidata en `handoffs/007-alta-compania-chat/CURRENT_TASK.md`, `TEST_REPORT.md` y evidencia propia por productor. API751 y SQLF906 disponibles; smoke integrado en curso. AC03/04 y AC05-UI r5 tienen evidencia E-UI propia, sin dictamen integral.

## Matriz ejecutable por criterio

Cada perfil de entorno/dato/preparación definido abajo es parte de cada fila. No hay comandos007 existentes: sus tareas proveedoras deben entregarlos y probarlos antes del consumidor. Se conservan los criterios y se bloquean solo los dependientes, sin diferirlos silenciosamente.

| Caso | Criterio | Capa / escenario | Entorno y versión | Cuenta | Datos | Preparar/reiniciar | Resultado esperado | Evidencia | Prepara | Ejecuta | Preflight |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AC-007-01 | FR-001, FR-023, FR-029, SC-007 | Angular, dos tamaños: cinco marcos/iconos, «+» debajo dentro y textos Q-004; cotejo Usuarios/captura PO | E-UI | A-CHAT | F-NUEVA / F-UI | P-UI, T002/T014 | Misma geometría/paleta, foco y nombre accesible de Compañías; textos exactos; Dispositivos conservado | EV-UI: recorte/computed/contadores | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-02 | FR-022, FR-027, SC-007 | Angular contra PreClinic: Aceptar/Rechazar normal, hover, foco y disabled | E-UI | A-CHAT | F-NUEVA / F-UI | P-UI, T002/T014 | Variante, color efectivo, fuente renderizada/peso/tamaño y estados originales; sin Danger | EV-UI: recorte/computed/contadores | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-03 | FR-003, FR-023, SC-001 | Angular: Compañías con campo vacío, ratón/Enter/Espacio | E-UI | A-CHAT | F-NUEVA / F-UI | P-UI, T002/T014 | Comando exacto, foco, cero envíos/HTTP/escrituras por activación | EV-UI: recorte/computed/contadores | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-04 | FR-004, SC-001 | Angular: borrador distinto y comando ya preparado | E-UI | A-CHAT | F-NUEVA / F-UI | P-UI, T002/T014 | Aviso y borrador intacto; comando idéntico no se duplica | EV-UI: recorte/computed/contadores | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-05 | FR-002, FR-024, SC-004 | Dos subcasos obligatorios: AC05-UI cuatro «+» sin acción; AC05-API tentativa directa de otra entidad | UI E-UI; API E-DEV | A-CHAT | F-UI; F-NUEVA para invariantes API | UI P-UI T002/T014 en B003; API P-DATA T009/T025/T026/T031 en B004 | UI: cero comandos/envíos; API: rechazo y cero escrituras. El padre AC05 solo se cierra en B005 con ambas evidencias | EV-UI y EV-E2E/invariantes separados | Developer | Tester | BLOCKED: preparación por subcaso, sin trasladar pase UI a API |
| AC-007-06 | FR-006, SC-004 | API/Angular: A-SIN-CHAT y sesión inválida envían comando; A-CHAT como control positivo | E-DEV | A-CHAT / A-SIN-CHAT; variantes propias/ajenas | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Sin acceso al CHAT se deniega antes de captura y hay cero altas; con acceso vigente puede iniciar sin permiso adicional | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-07 | FR-007, FR-008, SC-002 | Conversación: falta código, luego falta nombre | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Pide lo faltante, conserva lo válido; cero altas | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-08 | FR-008, SC-002 | API/SP y Angular: límites, espacios y formato según D-003 | E-DEV | A-CHAT | F-LIMITES50/100 y Unicode | P-DATA, PO-024/028, T009/T025 | Rechaza inválidos sin truncar ni normalización no aprobada | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-09 | FR-009, SC-002 | API/SP y Angular: código repetido y nombre repetido, cada uno activo/inactivo y con variaciones CI_AS | E-DEV | A-CHAT | F-DUP-C/F-DUP-N activos e inactivos | P-DATA, PO-024/028, T009/T025 | Identifica el campo repetido y conserva el otro válido; sin editar/reactivar/insertar | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-10 | FR-010, SC-003 | Angular: F-NUEVA válida | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Resumen exacto y dos acciones; cero altas antes de aceptar | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-11 | FR-011, FR-012, SC-004 | Angular/API: editar código/nombre y activar resumen anterior | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Confirmación anterior inválida; nuevo resumen; cero altas con la anterior | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-12 | FR-013, SC-004 | Angular/API: rechazar propuesta pendiente | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Cero filas nuevas y relaciones; sin éxito | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-13 | FR-014, FR-019, SC-003 | Angular→API→SP→DEV: aceptar F-NUEVA | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Una fila con datos confirmados; cero asignaciones | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-14 | FR-014, SC-004 | API/Angular: revocar acceso al CHAT o vencer sesión tras resumen | E-DEV | A-CHAT / A-SIN-CHAT; variantes propias/ajenas | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Denegación al aceptar; cero filas nuevas | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-15 | FR-016, FR-017, SC-005 | Integración: doble clic/solicitudes simultáneas de la misma aceptación | E-ISO + E-DEV | A-CHAT | F-FAULT/CONCURRENT | P-DATA + P-FAULT, T009/T023/T025 | Una operación/fila y resultado coherente; controles en curso deshabilitados | EV-E2E: traza saneada + invariantes; EV-FAULT | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-16 | FR-016, FR-018, SC-005, SC-006 | Integración F-ERROR: commit, pérdida de respuesta y reintento | E-ISO + E-DEV | A-CHAT | F-FAULT/CONCURRENT | P-DATA + P-FAULT, T009/T023/T025 | Recupera el mismo resultado; no segunda fila ni falso duplicado de la misma operación | EV-E2E: traza saneada + invariantes; EV-FAULT | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-17 | FR-009, FR-015, SC-005 | API/SP concurrente: mismo código/nombres distintos; luego códigos distintos/mismo nombre | E-ISO + E-DEV | A-CHAT | F-FAULT/CONCURRENT | P-DATA + P-FAULT, T009/T023/T025 | Máximo una fila por código y por nombre; la otra informa el campo en colisión y conserva el otro válido | EV-E2E: traza saneada + invariantes; EV-FAULT | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-18 | FR-015, FR-018, FR-026, SC-006 | Integración F-ERROR: fallo antes de commit/rollback | E-ISO | A-CHAT | F-FAULT/CONCURRENT | P-ISO, T005/T023 | Sin alta parcial, éxito ni detalles sensibles | EV-E2E: traza saneada + invariantes; EV-FAULT | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-19 | FR-011, FR-025, SC-004 | Angular/API: histórico, otra persona/conversación, recarga y cancelación | E-DEV | A-CHAT / A-SIN-CHAT; variantes propias/ajenas | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Confirmaciones antiguas o ajenas no escriben | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-20 | FR-019, FR-020, SC-004 | Servidor: payload con asignaciones o instrucción del modelo sin aceptación | E-DEV | A-CHAT | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Cero accesos y cero escritura decidida por IA | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-21 | FR-005, FR-025, SC-008 | Angular F-006: consultas y selección/inserción de las seis entidades; incluye el subcaso D-005 de consulta de Roles | E-DEV | A-CHAT | F-006 propio; par D-005 implícito/canónico | P-DATA, PO-024/028, T009/T025 | Lista/contexto correctos; inserta sin enviar, conserva borrador/cursor y no cruza con «+». En D-005, «roles de HINEBA» resuelve el código exacto de aplicación (`APPLICATION_ROLE`, ApplicationQuery=HINEBA, sin subject/screen); conserva la forma explícita y aclara una colisión exacta con una pantalla | EV-E2E: traza saneada + invariantes; EV-STATE; intent/filtro y versión API observados | Developer | Tester | PARTIAL: el filtro runtime y digest del API no están disponibles; `X-Faro-Agent-Calls=0` solo confirma que Foundry no intervino |
| AC-007-22 | FR-005, FR-025, SC-008 | Angular F-006: historial, badges, etiquetas USER/ROLE y limpieza de selecciones | E-DEV | A-CHAT | F-006 propio | P-DATA, PO-024/028, T009/T025 | Comportamientos vigentes afectados de SPEC006 conservados; sin reejecutar altas | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-23 | FR-017, SC-004 | Integración: Aceptar y Rechazar tardío | E-ISO + E-DEV | A-CHAT | F-FAULT/CONCURRENT | P-DATA + P-FAULT, T009/T023/T025 | Resultado único real; no afirma cancelación sin guardar tras commit | EV-E2E: traza saneada + invariantes; EV-FAULT | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |
| AC-007-24 | FR-021, SC-004 | Configuración/contrato: destino, dueño o permiso no acreditado | E-DEV | A-CHAT / A-SIN-CHAT; variantes propias/ajenas | F-NUEVA / F-UI | P-DATA, PO-024/028, T009/T025 | Escritura bloqueada; no fallback a REFA u otro principal | EV-E2E: traza saneada + invariantes; EV-STATE | Developer | Tester | BLOCKED: candidato/ejecutor/fixture por preparar |

## Perfiles de entorno y candidato

- **E-UI:** Angular22.3.0 en harness aislado. Developer puede usar el mecanismo del runner técnico documentado en T014; Tester ejecuta comprobaciones WEB en navegador/contexto QA propio, mediante @Browser o Playwright soportado. La versión real y el aislamiento se registran en T032/T033. Medir Light,1440×900 y390×844, escala100%, estados iguales y fuente realmente renderizada. No Google/sesión del PO.
- **E-DEV:** Angular local `http://localhost:4200`, proxy `/api`→`127.0.0.1:15009`, API compartida Mac y SQL `MarVirtualDb_Dev`. Manifiesto exacto build/SHA/imagen, navegador/contexto QA de Tester y contrato antes de ejecutar los casos funcionales; no heredar la versión de la lectura de metadata.
- **E-ISO:** Windows LocalDB, base efímera `FaroSpec007_<GUID>` y API de pruebas loopback con puerto efímero registrado. Compila el mismo proveedor/SP sobre esquema real; identidad doble solo en ejecutor, no producto. El fixture de fallo no se instala en DEV compartido. La ruta normal de guardado y recuperación se repite en E-DEV; las pruebas aisladas no la sustituyen.
- **E-DEV-INVITADO:** formulario de invitado de prueba visible solo en Faro DEV, basado en el acceso HINEBA y personalizado para ELFARO. «Invitado» es A-CHAT con autenticación normal por `POST /api/Auth/login`, sesión y policy vigentes; no es anónimo ni usa el branch API `GUEST`. Release no incluye la superficie Dev-only y conserva el login actual. Se permiten solo las escrituras estándar de sesión del login en el almacén DEV; no DDL, migraciones, altas de compañías ni SP de registro. A-CHAT se obtiene de la sección exacta en SECRET y no se registran credenciales ni tokens. No modificar HINEBA ni usar cuenta personal del PO.

Los destinos de desarrollo descritos aquí están cubiertos por PO-007-DEV-011. No crear otra base, servicio o perfil fuera de esos destinos. La ejecución Web usa navegador/contexto QA propio; el login rutinario sigue QA_LOGIN_DEV y no exige IAB. Versiones de SQL/SDK y hashes del esquema/fuentes se registran al preparar; si no están disponibles, la fila sigue bloqueada. No identificar una candidata por HEAD de un árbol con cambios.

## Cuentas y datos

Según el PO, A-CHAT tiene acceso al CHAT y A-SIN-CHAT no. Ambas cuentas existentes se usan en QA con sesiones separadas; no se crean cuentas. A-CHAT tiene acceso propio de Tester acreditado por login/historial. PO-007-DEV-021 autoriza exclusivamente una membresía temporal ELFARO para A-SIN-CHAT, sin roles/pantallas/CHAT, con retirada al finalizar los casos; Developer acreditó login200/listadoCHAT403, todavía no QA WEB propio. Las escrituras de compañías/operaciones y su reset pertenecen a P-DATA, y las fallas inyectadas solo a E-ISO; el login T040 por sí solo no demuestra el SP. No se guardan emails completos, tokens o credenciales. Google T003 queda fuera de alcance/no ejecutado por PO-030, no bloquea cierre ni cambia la política de Faro.

**Aclaración de trazabilidad D-005:** D-005 se mapea al subcaso de consulta de Roles dentro de AC-007-21/F-006; no crea un caso 25 ni cambia la cobertura base de 24 criterios. La decisión del PO fija código exacto de aplicación. Tester observó HTTP200, intent `APPLICATION_ROLE` y `X-Faro-Agent-Calls=0` en ambas formulaciones; eso no acredita el filtro runtime `ApplicationQuery=HINEBA`, una colisión exacta de pantalla ni el digest de API. Mantener AC21 PARTIAL hasta evidencia correlacionable; preservar los resultados de los otros cinco tipos de entidad.

### Gate de acceso HINEBA/ELFARO (preflight, no suma casos AC)

| Comprobación | Entorno | Resultado esperado | Evidencia |
|---|---|---|---|
| Reutilización visual/flujo | E-DEV-INVITADO | Formulario y secuencia coinciden con fuente HINEBA; solo identidad/microcopia ELFARO se personaliza | Archivos/clases fuente y captura; sin flujo inventado |
| Exclusión de producción | E-DEV-INVITADO + Release | Formulario de invitado aparece solo en DEV; Release conserva la pantalla actual | Build/configuración Release inspeccionada y prueba negativa |
| Aplicación del login | E-DEV-INVITADO | La UI llama `POST /api/Auth/login` con aplicación ELFARO; contrato y validación del API se conservan | Tráfico saneado por ruta/código HTTP; no guardar ni mostrar token |
| Autenticación A-CHAT | E-DEV-INVITADO | A-CHAT se autentica por login normal; se registra aparte del acceso al chat | Resultado saneado, alias y estado; sin email completo/credenciales/tokens |
| Autorización CHAT | E-DEV-INVITADO | A-CHAT entra al chat solo mediante la policy normal del servidor | Resultado propio de acceso, separado de autenticación; no ejecutar SP de alta |
| No regresión de HINEBA | E-DEV-INVITADO | No se modificaron fuentes HINEBA y el patrón compartido sigue intacto | Comparación de estado/hash de fuentes; no despliegue |

### Comprobaciones de T040 (fuera de los 24 AC)

| ID | Caso controlado | Resultado esperado | Evidencia / límite |
|---|---|---|---|
| T040-U01 | Comparar el formulario y secuencia de acceso contra la fuente HINEBA existente | Reutilización demostrable con personalización limitada a ELFARO | Archivos/clases origen/destino y captura saneada; sin cambios en HINEBA |
| T040-U02 | Dev build muestra formulario A-CHAT y Release lo excluye | Superficie de invitado aparece en DEV y no forma parte del acceso Release actual | Build/configuración y verificación negativa de producción |
| T040-U03 | Inicio normal A-CHAT desde el flujo ELFARO | UI invoca `POST /api/Auth/login` con aplicación ELFARO; el API resuelve la cuenta y emite sesión normal | Estado HTTP/resultado autenticado; no copiar token ni credenciales |
| T040-U04 | Validación server-side posterior al login | Sesión conserva identidad, aplicación y permisos; acceso CHAT se verifica por separado | Resultado del control normal de acceso, sin llamada al SP de alta |
| T040-U05 | Fallo de contraseña, estado de cuenta o aplicación inválida | El API rechaza sin habilitar sesión/chat; UI sigue el feedback existente | Evidencia saneada; no revelar secreto ni cuerpo sensible |
| T040-U06 | Inspección de efectos estándar del login en DEV | Solo operaciones normales de sesión (último acceso/refresh token); cero alta de compañía/cambio de permisos | Revisión código/ruta y salida saneada; no ejecutar SP de alta |

La autenticación real de A-CHAT y el acceso al chat se registran por separado.
El login normal puede escribir únicamente sus efectos de sesión estándar en el
almacén DEV, conforme a PO-007-DEV-017. Estas pruebas no ejecutan el SP de alta
de compañía ni sustituyen el QA integral. La comprobación independiente WEB
de A-SIN-CHAT permanece pendiente, con fixture puntual PO-021 disponible.

## Pruebas suplementarias T041 — timeout y diagnóstico del login QA DEV

Estos controles son preparación técnica fuera de los 24 casos AC. Se ejecutan
con respuestas simuladas en Angular antes de cualquier nuevo login Web. Cada
espera tiene límite de 15 segundos, se comprueba con reloj simulado y no emite
una segunda solicitud automática.

| ID | Caso controlado | Resultado esperado | Evidencia / límite |
|---|---|---|---|
| T041-01 | El POST simulado `/api/Auth/login` no responde antes del límite | Termina la etapa «Iniciando sesión…» con `timeout`; formulario recuperable y contraseña limpia | Test unitario Angular con reloj/HTTP simulado; cero HTTP real, cero reenvíos |
| T041-02 | Login simulado exitoso y GET simulado `my-screens` no responde antes del límite | Termina la etapa «Verificando acceso…» con `timeout`; no se muestra acceso exitoso y se recupera `/login` | Test unitario con guard simulado; cero cambio de permiso/policy, cero reenvíos |
| T041-03 | El POST y la verificación simulados rechazan | Diagnóstico identifica la etapa `failed`; formulario y mensaje recuperables sin repetir la llamada | Revisar campos visibles y conteo de solicitudes en pruebas sintéticas; no exponer cuerpo/token |
| T041-04 | Login y verificación simulados completan dentro del límite | «Iniciando sesión…» precede «Verificando acceso…» y solo el resultado aprobado navega al chat | Prueba sintética; no acredita autenticación o autorización real |
| T041-05 | Build Release/Google | Se conserva intacto el login normal de Google y no se incorpora la UI de login DEV | Cotejo de configuración/fuentes; no enviar ni desplegar |

- **F-NUEVA:** Code y Name reservados por RunId, ausentes antes, longitud válida y activo al crear.
- **F-UI:** borradores vacíos/distintos/al límite y seis referencias controladas, sin acceder a negocio real.
- **F-DUP-C/F-DUP-N:** una compañía activa y una inactiva por cada valor objetivo independiente. El intento de alta repite el campo; el fixture no siembra dos compañías con una clave ilegal. Incluir mayúsculas/acentos y extremos U+0020 bajo CI_AS.
- **F-LIMITES:** 49/50/51 y99/100/101 unidades UTF-16, vacíos y extremos; preservar el otro campo válido, sin truncar. Controles de Unicode distinguen unidades de capacidad de glifos.
- **F-006:** referencias sintéticas de seis entidades y contexto/historial del baseline, sin modificar fixture compartido006.
- **F-FAULT/CONCURRENT:** mismo operationId/revisión y dos operaciones distintas con mismo Code o Name; dos conexiones y barrera. El fallo antes de commit se provoca solo en E-ISO después de escribir y antes de confirmar, por mecanismo del ejecutor (por ejemplo trigger de prueba en la tabla operativa clonada), no por un rechazo previo a SQL. La supresión de respuesta después de commit acredita primero el commit y conserva operationId.

## Preparación, ejecución y reset

- **P-UI (T002/T014):** capturar originales inmutables, verificar Inter y ajuste/foco; iniciar harness, esperar reposo y tomar contadores antes/después de cada acción. Finalizar perfil aislado y limpiar solo estado del harness. Una apertura inicial no se atribuye al clic del «+».
- **P-DATA (T009/T025; acceso QA PO-024/028):** validar destino/principal y registrar el candidato/RunId y los identificadores sintéticos usados. Ejecutar el caso y verificar Code/Name, resultado antes/después y `CompanyApplications=0` para el Id nuevo y controles iguales por contenido/identidad, no solo cantidad. **Por PO-007-DEV-029, las compañías sintéticas creadas en la base de pruebas DEV pueden permanecer después de estas pruebas; no se exige restaurar ni resetear tras el caso.** Registrar sus códigos/nombres y el resultado saneado para evitar colisiones en corridas posteriores. No borrar por prefijo ni afectar datos ajenos. La preparación/limpieza de bases E-ISO desechables conserva su ciclo propio.
- **P-ISO (T005/T023):** crear base de nombre exacto generado/manifiesto, aplicar esquema representativo/script revisado, preparar identidad solo del test host y fallo exclusivo de esa base. Verificar rollback y ausencia de compañía/resultado parcial. Destruir solo la base exacta propia tras comprobar nombre/identidad/manifiesto; nunca una base por mera coincidencia de prefijo.
- **P-FAULT (T023):** señal inequívoca pre/post commit, requests/resultado por identidad y barrera de concurrencia. Timeout solo no demuestra punto de fallo. En E-DEV la pérdida de respuesta se hace en adaptador cliente del ejecutor tras recibir/acreditar COMMITTED, sin cambiar API/infraestructura.

Estos pasos se convertirán en comandos reales de `tests/Invoke-Spec007Fixture.ps1`, runner y entrada .NET durante implementación aprobada. Antes de READY_FOR_DEV de cada consumidor, su preparación pendiente debe tener recurso ejecutable o proveedor autorizado/condición comprobable conforme al workflow. La simple promesa de un script no es PASS.

## Evidencia y preflight de QA

EV-UI: recortes originales/candidato y computed color/fondo/borde/fuente/peso/tamaño/línea/geometría/icono, teclado y contadores. EV-E2E/STATE: versión exacta, solicitudes/errores saneados, operación/revisión sintéticas, respuestas y verificador de invariantes. EV-FAULT: punto real de commit, conexiones/barrera y estado final. Guardar hashes y productor en índice; no secretos, usuarios reales ni detalles de conexión.

FR-027 se demuestra por AC01/02 y la comparación independiente. FR-028 se demuestra para todos los casos mediante T009/T023/T031/T032 y este preflight; no necesita inventar un criterio de producto adicional.

| Dependencia | Tarea previa / dueño | Condición de salida | Verificación propia de Tester |
|---|---|---|---|
| Referencias/Inter/foco | T002/T014/T017, Developer | Originales accesibles y candidato cotejado con misma fuente/estados | Abrir originales y repetir medición/captura, no copiar PASS DEV |
| Cuentas autorizadas | PO-024/028, Developer | A-CHAT/A-SIN-CHAT utilizables por canal privado; login Google T003 excluido por PO-030 | Comprobar las identidades requeridas por AC sin sesión PO; Google no se ejecuta ni bloquea cierre |
| Fixture/datos de prueba | T009/T025, Developer | Base DEV de pruebas identificada; manifiesto y datos sintéticos atribuibles; sin restauración posterior obligatoria por PO-007-DEV-029 | Registrar candidato/RunId, valores sintéticos no sensibles, invariantes y asignaciones; conservar los registros de la prueba |
| Fallos/concurrencia | T023, Developer | Señales reales antes/después commit y dos conexiones | Repetir caso afectado, no aceptar un timeout ambiguo |
| Candidata exacta | T027..031, Developer | Mismo paquete/imagen/build con smoke real | Acceder al candidato e identificar versión antes de IN_QA |

Estado actual: login/preflight y matriz de24 casos documentados. T032 registra acuse en HMS y permanece abierto solo por la identidad/version del API runtime y su vínculo al manifest. T003 Google queda fuera de alcance/no ejecutado por PO-030, no bloquea cierre y no altera criterios de autorización. Registro final por caso en QA_COVERAGE/TEST_REPORT con PASS/FAIL/PARTIAL/BLOCKED; evidencia DEV y PO_MANUAL conservan su fuente.

## Matriz ejecutiva por bloque

| Bloque | Cobertura prevista | Aceptación / límite |
|---|---|---|
| B001 Preparación | Prerrequisitos de todos | No acredita un AC funcional |
| B002 Proveedor SQL/API | Capas backend de AC06/08/09/11..20/23/24 | Prueba de proveedor, no PASS del recorrido Angular completo |
| B003 Disparador | AC01/03/04 y AC05-UI | Solo UI aislada; no requiere SQL ni cierra AC05 completo |
| B004 Flujo/candidata | AC02/06..20/23/24, preparación AC05-API y smoke | T026/T031 preparan tentativa servidor tras B002/T025; candidato real antes de handoff |
| B005 QA/regresión | AC01..24; AC21/22 regresión propia | Dictamen independiente final por candidato y caso; sin heredar PASS006 |

AC-007-05 conserva su ID padre y no se elimina ni difiere. Los subcasos UI/API
tienen preparación/evidencia separadas; el resultado conjunto exige ambos.

No eliminar ni diferir casos para desbloquear un bloque. En datos mutables se sigue orden secuencial salvo prueba explícita de concurrencia. La regresión006 conserva baseline, pendientes y fuente por SHA/caso; no convierte QA PARTIAL en aprobación global.

## Aprobación y condición de entrada QA

El PO aprobó la ejecución de esta matriz de 24 casos bajo PO-007-DEV-011
(2026-12-07, America/Mexico_City). Esta aprobación no es evidencia de ejecución:
Los casos funcionales requieren su candidata, dependencias y handoff L3. El login es una comprobación de preparación ejecutable antes de IN_QA: abrir localhost:4200/login, rellenar usuario/contraseña QA desde SECRET y pulsar Iniciar sesión. No exigir SSH, otro host, IAB/portapapeles, marcador o reset de negocio para ese acceso.


## Identidades y login QA — procedimiento vigente PO-007-DEV-028

Ejecutar [QA_LOGIN_DEV](../../../handoffs/QA_LOGIN_DEV.md): abrir `http://localhost:4200/login`, introducir usuario y contraseña QA desde SECRET en memoria y pulsar **Iniciar sesión**. Usar contexto QA propio y entrada directa soportada; continuar los casos autorizados en la misma página. No pedir login manual al PO ni una aprobación por cada intento.

El lector existente resuelve A-CHAT, A-SIN-CHAT o A-MFRIOS por alias autorizado, sin imprimir usuario, contraseña ni tokens. El login es parte del preflight; candidato, datos/reset y referencias condicionan los casos respectivos, sin bloquear la autenticación rutinaria. A-CHAT es control positivo; A-SIN-CHAT/A-MFRIOS pueden autenticar y tener CHAT denegado. Autenticación y autorización tienen resultados separados. La relación existente no se modifica ni resetea para conseguir el acceso.

El formulario DEV usa el login/API normal y conserva sus efectos estándar de sesión. Google y Release mantienen sus pruebas particulares. La exclusividad IAB/portapapeles y el gate remoto quedan sustituidos por la instrucción local del PO. La evidencia propia [TEST-login4200](../../../handoffs/007-alta-compania-chat/evidence/TEST-login4200-20261208-tester01/TEST-login4200.md) acredita un ingreso A-CHAT e historial, no los 24 AC ni todas las rondas.

## Pruebas suplementarias — ejecutor QA aislado PO-007-DEV-024

No alteran AC-007-01..24 ni acreditan por sí mismas login Google o fidelidad visual.

| ID | Criterio | Capa / escenario | Cuenta | Preparación/reset | Resultado y evidencia | Responsable | Gate |
|---|---|---|---|---|---|---|---|
| QA-RUN-01 | Acceso y candidata | Abrir localhost:4200/login desde contexto QA y autenticar como parte del preflight | alias del caso | Formulario y lector disponibles; observar versión. Datos/reset se verifican para el caso funcional | Login observado sin secretos; acuse integral separado | Tester | Login antes de IN_QA; restantes requisitos por caso |
| QA-RUN-02 | Acceso positivo | Angular real → login → historial protegido | A-CHAT | contexto limpio antes/después | auth y permiso separados; cero writes | Tester | 3 rondas |
| QA-RUN-03 | Acceso negativo | Angular real → login → my-screens vacío, historial/alta denegados | A-MFRIOS | Relación existente sin roles; conservar sin Apply/Reset | auth PASS; my-screens vacío; denegación en historial y alta; cero writes de negocio | Tester | 3 rondas |
| QA-RUN-04 | Timeout | respuesta lenta simulada | sintético | sin cuenta/datos | etapa agotada, formulario recuperado, sin reenvío | Developer; Tester revisa | antes de retest |
| QA-RUN-05 | Redacción | canarios en errores/reporteros/artefactos | sintético | limpiar artefactos | booleanos de ausencia; error saneado | Developer + Tester | antes de IN_QA |
| QA-RUN-06 | Aislamiento | proceso nuevo por identidad | alias | sin copiar almacenamiento | rondas independientes, cero secretos y writes | Tester | suite |
| QA-RUN-07 | Continuación SPEC | AC06 y D-005/AC21 vigentes | según caso | reset registrado | resultado por caso, sin inferir PASS del preflight | Tester | después de preflight |
| QA-RUN-08 | Fixture negativo A-MFRIOS | Preflight de pertenencia existente | A-MFRIOS | PO-026, SQL read-only; 1 relación activa preexistente, no atribuible al ciclo, 0 roles | Recibo de conteos sin PII; sin DML/Reset, preservar la fila existente | Developer; Tester confirma preflight | antes de QA-RUN-03 |
