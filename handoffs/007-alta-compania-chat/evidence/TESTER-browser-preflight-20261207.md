# Preparación de @Browser — Tester, SPEC 007

**Registro:** 2026-12-07T16:56:21-06:00 · America/Mexico_City.  
**Productor:** Tester; comprobaciones propias mediante herramientas del chat vigente.  
**Resultado de preparación:** `BLOCKED`, canal @Browser no disponible. No es dictamen funcional, acuse T032 ni entrada `IN_QA`. Ningún AC fue ejecutado en esta preparación.  
**Git revalidado al registrar:** rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; esta identidad no acredita una candidata 007.

## Comprobación realizada

Se leyeron la skill `computer-use`, la skill local `faro-tester` y el canon `AGENTES/TESTER/AGENTS.md`. El PO exige @Browser para las pruebas WEB de Tester.

Se intentó crear únicamente una pestaña en blanco, sin visitar Faro ni introducir credenciales:

```javascript
var qa07BrowserTab = await cua.createBrowserTab("iab", "about:blank", { visible: false });
```

Respuesta exacta:

```text
Browser is not available: iab
```

Después se ejecutó `await cua.listBrowsers();`. El inventario mostró únicamente Chrome mediante extensión, perfil personal `vladimir`. No apareció `iab`/@Browser.

No se creó una pestaña @Browser, no se abrió el producto ni se accedió a pestañas, sesión o credenciales del perfil personal. No se usó Chrome como alternativa ni se sustituyó el canal requerido por CDP, CLI u otra automatización. Las llamadas y respuestas quedan en el chat vigente; no se obtuvieron capturas del producto.

## Requisito concreto pendiente

Debe exponerse un @Browser/`iab` aislado a este chat, sin depender de la sesión personal del PO. La habilitación se comprobará creando una pestaña en blanco y observando su estado inicial mediante la herramienta. No se ha demostrado que iniciar sesión en Faro resuelva la ausencia del canal.

Después, T032 requiere además la entrega Development: candidata exacta accesible e identificable, smoke sobre esa versión, cuentas sintéticas autorizadas por canal privado, datos/reset reproducibles y referencias visuales. La disponibilidad de un navegador no sustituye esas comprobaciones ni acredita resultados funcionales.

## Orden recomendado de los 24 casos

Propuesta para después de la entrega y el acuse pre-IN_QA; no representa ejecuciones:

| Orden | Casos | Dependencia principal |
|---|---|---|
| 1 | AC01, AC02, AC03, AC04 y AC05-UI | Candidata UI, referencias originales y escenarios de borrador/resumen accesibles en @Browser |
| 2 | AC06, AC24 y AC05-API | Accesos autorizados/no autorizados, proveedor DEV y verificador de invariantes |
| 3 | AC07, AC08, AC09, AC10 | Captura autorizada, límites y duplicados sintéticos de Code/Name |
| 4 | AC11, AC12, AC14, AC19, AC20 | Resúmenes vigentes/antiguos, cancelación, revocación y aislamiento por persona/conversación |
| 5 | AC13 | Datos nuevos reservados y verificación de una compañía sin asignaciones |
| 6 | AC18, AC15, AC17, AC16, AC23 | Fallos controlados antes/después de commit, reintento y dos conexiones con barrera donde corresponde |
| 7 | AC21, AC22 | Regresión006 afectada, baseline por SHA/caso y referencias sintéticas de las seis entidades |

Los datos mutables se preparan y reinician por caso; solo las pruebas explícitas de concurrencia se solapan. Las comprobaciones WEB usan siempre @Browser; la evidencia de las capas API/SP previstas en la matriz complementa el recorrido y no lo sustituye.

**AC-007-05 conserva un único ID padre y dos subcasos obligatorios:** UI se prepara en B003; API se prepara en B004. Tester solo cierra el padre en B005 con ambas evidencias independientes, rechazo de la tentativa de otra entidad y cero escrituras. El pase UI no se traslada a API. Véase la [matriz de pruebas](../../../specs/007-alta-compania-chat/tests/test-plan.md).

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Disponer del canal aislado | PO (Vladimir) | BLOCKED: `iab` no está disponible en el inventario observado | Canalizar la habilitación de @Browser para este chat |
| Entregar candidata e insumos | Developer | Pendiente de entrega verificable para T032 | Entregar versión exacta, smoke, cuentas, reset y referencias |
| Reactivar la entrada a QA | Coordinator | Pendiente de candidata y canal aislado | Asignar T032 con HMS vigente cuando estén disponibles |
| Acreditar entrada independiente | Tester | T032 no iniciado; sin casos funcionales ejecutados | Comprobar sus prerrequisitos y registrar acuse antes de IN_QA |
