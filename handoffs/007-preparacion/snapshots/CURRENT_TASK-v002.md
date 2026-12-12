# TRIBU 07 — HMS de preparación

**Registro:** 2026-12-07, America/Mexico_City (UTC−06:00).  
**Responsable vigente:** Coordinator.  
**Estado:** preparación técnica completada; SPEC 007 todavía no creada ni aprobada.  
**Nivel:** pendiente de conocer el alcance; no se inició Clarify, Plan, Tasks ni Analyze.  
**Candidato / bloque funcional:** no definidos.  
**Snapshot previo:** `handoffs/007-preparacion/snapshots/CURRENT_TASK-v001.md`.  
**Último evento:** cierre de PREP-007-TEST, ejecutor existente identificado por
Tester el 2026-12-07 a las 14:58, America/Mexico_City.

## Autorización y fuentes

El PO solicitó en el chat vigente que Coordinator lidere la TRIBU 07, asigne
trabajo a Developer y Tester en este mismo chat y verifique comprensión y acceso
para desarrollar la plataforma WEB. Indicó SECRET como fuente de credenciales.
Esta solicitud autoriza la incorporación y las comprobaciones de acceso aquí
registradas; no equivale a aprobación de SPEC/Plan/Tasks ni de implementación.

Se leyeron las tres skills locales y sus documentos canónicos, junto con
`AGENTS.md`, `../AGENTS.md`, `.specify/memory/constitution.md` (1.7.0),
`handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md` y el índice del proyecto.
Las rutas de este registro se expresan desde la raíz del proyecto.

Antes de esta preparación no había directorios de SPEC o handoff 007.
`.specify/feature.json` selecciona `specs/006-portapapeles-visual-chat` y no se
detectaron variables `SPECIFY_*`. No se ejecutaron herramientas Spec-Kit ni se
alteró el selector. Las autorizaciones de SPEC anteriores no se transfieren a 007.

## Coordinación y acuses

Las asignaciones fueron entregadas mediante las herramientas de colaboración
del chat actual. Ambos agentes devolvieron acuse y resultados; no se crearon
chats de usuario separados.

| Asignación preparatoria | Origen → destino | Entrega y acuse verificables | Resultado |
|---|---|---|---|
| PREP-007-DEV: lectura de fuentes, herramientas, credenciales y acceso DEV | Coordinator → Developer | `collaboration.spawn_agent`: `developer_tribu07`; acuse y respuesta final recibidos el 2026-12-07 | Preparación ejecutada, sin iniciar implementación |
| PREP-007-TEST: lectura de reglas, proxy, herramientas y requisitos para QA independiente | Coordinator → Tester | `collaboration.spawn_agent`: `tester_tribu07`; acuse y respuesta final recibidos el 2026-12-07 | Preparación ejecutada, sin IN_QA ni dictamen funcional |

Coordinator posee decisiones SDD, clasificación, dependencias, matriz ejecutable
y handoffs. Developer posee implementación autorizada, pruebas técnicas,
preflight/smoke y DEV_REPORT. Tester conserva comprobaciones y dictamen propios
en L2/L3; L1 usa autoverificación de Developer. Las asignaciones PREP no son
Tasks de implementación ni sustituyen las puertas del workflow.

## Acceso para desarrollo WEB — evidencia de Developer

Productor: Developer; comprobaciones del 2026-12-07, 14:55–14:56,
America/Mexico_City. Resultados recibidos por el canal de colaboración.

| Comprobación | Resultado observado | Límite |
|---|---|---|
| Fuentes y recursos | Lectura disponible de `MarVirtualWeb/`, `../API_dev/Mantarraya.Auth.Api/`, `../API_dev/Utilerias/`, `../Hineba/Shared/Hineba.AlphaInventory/`, `Plantilla/angular/` y runbook DEV | No acredita homologación con el código activo de Mac |
| Herramientas | Node 24.19.0, npm 11.17.0, .NET SDK 11.0.100; sqlcmd y SSH presentes | No se ejecutaron builds ni suites |
| Dependencias instaladas | Angular 22.3.0, TypeScript 6.0.3, Vitest 4.1.12; API con destino net8.0 | Disponibilidad local, no validación de un cambio |
| Angular local | `http://localhost:4200/` responde HTTP 200; escucha en `::1:4200` | No escucha en `127.0.0.1:4200`; no se verificó login ni flujo funcional |
| API DEV | `127.0.0.1:15009` accesible; `/swagger/index.html` responde HTTP 200 | Candidato/paquete/imagen no correlacionados para 007 |
| SQL DEV | PASS de acceso autenticado: `127.0.0.1,11433`; salida 0; identidad `MarVirtualDb_Dev \| marvirtual_dev \| marvirtual_dev` | Solo identidad de conexión; no lectura de tablas ni permisos de migración |
| Fuente privada | `.secrets/Credenciales.env` legible; destino/base/principal coinciden con el workflow; excluido de Git y sin archivos rastreados bajo `.secrets/` | No se copiaron valores a chat, código ni evidencia |
| Git de la plataforma | Rama `main`; HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; 381 entradas preexistentes | Árbol con cambios; HEAD no identifica por sí solo una candidata |
| Git de la API oficial | `NO_DISPONIBLE` | No se inicializó Git ni se bloqueó la preparación por ello |

Comando SQL ejecutado, sin contraseña en argumentos:

```powershell
sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -l 8 -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, SUSER_SNAME() AS LoginName, USER_NAME() AS DatabaseUser;" -h -1 -W -s "|"
```

La credencial se leyó en memoria desde la fuente local indicada por el PO y se
suministró exclusivamente mediante entorno efímero del proceso hijo. Developer
confirmó su retirada y la ausencia de `SQLCMDPASSWORD` al terminar. La evidencia
histórica de SPEC 005 ayudó a localizar el lector; la autorización de esta
comprobación proviene de la solicitud actual. Cuando se defina el bloque SQL,
se comprobarán los permisos mínimos aplicables conforme al workflow.

## Preparación independiente de Tester

Productor: Tester; comprobaciones propias del 2026-12-07, 14:56–14:57,
America/Mexico_City. No son QA funcional ni acuse pre-IN_QA.

- Lectura independiente disponible de las fuentes WEB, plantilla y API oficial.
- `MarVirtualWeb/proxy.mantarraya-dev.json` configura `/api/**` hacia
  `http://127.0.0.1:15009`; `angular.json` lo utiliza para `serve`.
- `HEAD http://localhost:4200/` y `GET` de Swagger devolvieron HTTP 200, sin
  imprimir cuerpos. Esto solo acredita disponibilidad.
- Chrome 158.0.8127.108, Edge 158.0.4370.61 y Chromium de caché Playwright
  156.0.8078.4 localizados. No se usó una sesión del PO ni se lanzó navegador.
- En la revisión adicional de las 14:58, Tester identificó ejecutores existentes
  con Edge y CDP mediante `WebSocket` nativo de Node, usando perfil aislado:
  `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs` y
  `handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-fullset-Angular-fix36-20261206.mjs`.
  Se comprobó su mecanismo por lectura; no se ejecutaron para 007. Playwright
  no se resolvió desde proyecto, módulos npm globales o runtime Node REPL; el
  ejecutor existente permite preparar el bloque futuro sin instalarlo por este
  hallazgo. No se heredan casos, datos ni autorizaciones de SPEC 006.
- Tester verificó selector, ausencia de SPECIFY_* y Git por su cuenta. No leyó
  secretos ni ejecutó SQL, login, Foundry o pruebas funcionales.

Los comandos de preparación incluyeron lecturas con `Get-Content`, inventarios
con `Get-ChildItem`/`rg`, versiones de herramientas, resolución de módulos,
comprobación de sockets, HTTP sin cuerpos y metadatos Git. Los resultados de
Developer se mantienen separados de las comprobaciones propias de Tester.

## Pendientes y condiciones de salida

1. El PO debe indicar el objetivo funcional de SPEC 007 o la ubicación de un
   documento existente. La pregunta se presentó en el chat mientras continuaba
   la preparación. No se inventó alcance ni se heredaron pendientes de SPEC 006.
2. Coordinator podrá entonces clasificar el nivel y preparar SDD, dependencias,
   decisiones y matriz ejecutable por criterio antes de READY_FOR_DEV.
3. La implementación requiere SPEC/Plan/Tasks y bloque aprobados, con módulos,
   destinos y criterios definidos. No se emitió DEV_REPORT para esta preparación.
4. Para L2/L3, Developer entregará candidato exacto, accesos por canal privado,
   fixtures sintéticos reiniciables, referencias visuales aplicables y smoke
   sobre ese candidato. Tester verificará esos insumos desde su entorno aislado
   antes de emitir el acuse pre-IN_QA y los resultados funcionales por separado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Indicar objetivo o documento de SPEC 007 | PO (Vladimir) | Pendiente; no existe alcance funcional recuperable | Sí: describir la funcionalidad o indicar su ubicación |
| Preparar el paquete SDD y los bloques verificables | Coordinator | Pendiente del objetivo funcional | No |
| Ejecutar el primer bloque autorizado | Developer | Pendiente de SDD y bloque aprobados; acceso básico DEV comprobado | No |
| Ejecutar preflight y QA independiente si corresponde | Tester | Pendiente de nivel L2/L3, HMS y entrega DEV verificable | No |
