# Decisiones y autorizaciones — SPEC 006

**Fecha/zona de entradas:** 2026-12-02 · America/Mexico_City. Registro append-only de desarrollo, no bitácora administrativa del producto.

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-001 | «trabaja en la SPECIFICACION y DEFINICION DEL SPEC06»; solicitud Portapapeles visual del chat | Elaborar paquete SDD y definir flujo/casos/diseño/destinos propuestos. | No aprobación de SPEC/Plan/Tasks ni permiso de implementar. |
| PO-006-LIMIT-001 | «no ejecutes nada hasta terminar el ANLYZE» | Completar definición/análisis documental sin ejecutar producto. | Sin código, tests/build, SQL ni despliegues. Terminar Analyze no activa permiso de ejecución. |
| PO-006-SCOPE-001 | «No, lo único que no se tiene que guardar es los botones azules seleccionados. Todo el demas funcionamiento del CHAT se queda como esta» | Sólo selecciones temporales; conservar historial/mensajes/borrador/contexto/funcionamiento actual. | Sustituye limpieza de mensajes y conversación nueva de solicitud inicial; no borrar historial ni persistir selecciones. |
| PO-006-VIS-001 | Capturas del Badge Flat/Small/Cyan y nodo Figma 1:40 | Identificar pieza y composición; originales preservados. | No aprobación de cambios globales ni variante Primary. |
| PO-006-VIS-002 | «usa lo que esta en la plantilla» | Tras diferencia localizada, usar Badge plano nativo Angular `badge bg-secondary`, con colores/tamaños/pesos/padding originales. | Excepción limitada al Badge de selección; resto conserva diseño aprobado. No autoriza implementación del paquete. |

No existe aprobación de ejecución, commit, push, despliegue ni cierre SPEC 006.

## Orden posterior — ciclo SDD-006-002

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-SDD-002 | «ejecuta en este orden CLARIFY,PLAN,TASK y ANALYZE» | Reejecutar esas cuatro etapas sobre SPEC 006, incluidos sus auxiliares oficiales de resolución/setup, actualización documental y análisis read-only de insumos. | La aprobación de ejecución se limita al SDD. No aprueba SPEC/Plan/Tasks para implementar ni habilita tests/build de producto, SQL, API, despliegue, commit, push o cierre. |

La frase de ausencia de aprobación del registro anterior conserva su fecha y
alcance de producto. Esta entrada añade la autorización documental expresa sin
convertirla en autorización de Development/QA.

## Aprobación del paquete e inicio de Development

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-001 | «Adelante con el desarrollo»; «cambio la IP del Tunnel @192.168.3.188. Continua con el inicio del desarrollo» | Aprueba SPEC/Plan/Tasks de SPEC 006 y las actividades declaradas en sus bloques. Se inicia B-006-001 (T001–T005), con destino local `MarVirtualWeb/`, referencia oficial `../API_dev/` y comprobaciones de integración sólo contra DEV según el SDD. | IP comunicada: `192.168.3.188`; puerto de túnel 15009 usado para preflight, conexión aún no disponible. No autoriza T026 `Enviar`, producción, SQL, cambios de `.env.dev`/Azure, commit, push ni ampliar destinos. Consumidores API/UI siguen sujetos a dependencias/preflight y a los gates de cada bloque. |

**Aclaración técnica registrada 2026-12-02:** `192.168.3.188` es el peer SSH
de la Mac para `Traer`; el forward local Angular sigue en `127.0.0.1:15009` →
Mac `127.0.0.1:15008`, según el runbook. `Traer` con `-MacIP 192.168.3.188`
completó y conservó el `HostKeyAlias` fijado existente. El intento TCP directo
desde el sandbox no tiene permiso de socket y no permite dictaminar la ruta de
la aplicación. No se cambió `proxy.mantarraya-dev.json`.

## Decisión visual posterior — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-VIS-003 | «el bloqueo visual por fuentes. Sigue las de la plantilla» | Para el componente de relaciones/cajas de SPEC 006, usar la familia base Inter definida por la plantilla Angular en títulos y textos que hoy declaran Wix Madefor Display e Instrument Sans. | Sólo cambia familia tipográfica donde esos valores están declarados; conservar tamaño, peso, color, línea, espaciado, dimensiones y el resto de componentes. No altera el Badge Q-003 ni resuelve/certifica descarga remota de fuentes. |

## Autorización explícita de despliegue DEV — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-002 | «si estas autorizado para desplegar en DEV lo necesario para la mejora» | Autoriza T026 `Enviar` para la candidata SPEC 006 ya compilada por `Preparar`: `handoffs/006-portapapeles-visual-chat/evidence/SPEC006-candidate-local.tar.gz`, SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`, al `mantarraya-dev` de Mac `192.168.3.188`. Requiere conservar imagen previa, verificar Swagger/versión y permitir rollback del runbook. | Sólo ese paquete/destino y la mejora SPEC 006. No autoriza SQL/migración, `.env.dev`, Azure, producción, commit/push, ni otro servicio/paquete/destino. |

## Ajuste de presentación para selección de usuario — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-UI-003 | «Al usuario GONZALOHINEBA@GMAIL.COM (Gonzalo) quítale (Gonzalo) deja solo el GONZALOHINEBA@GMAIL.COM»; aclaración «Cuendo lo subes a la caja» | Al seleccionar una referencia estructurada `USER` cuyo texto tiene formato correo seguido por nombre entre paréntesis, la ficha de la caja y su inserción usan sólo el correo. La respuesta original conserva su etiqueta; ID/tipo se conservan. | Sólo transformación temporal en la selección de caja. No modifica el registro/contrato/API, no altera otros tipos ni persiste el valor. |

## Autorización explícita para enviar la candidata T034 — 2026-12-02 · America/Mexico_City

| ID | Fuente PO en chat vigente | Alcance / efecto | Límite |
|---|---|---|---|
| PO-006-DEV-003 | Respuesta explícita “Sí, ejecutar Enviar” a la pregunta que identificó el destino `mantarraya-dev` en `192.168.3.188` y el tar SHA-256 `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. | Autoriza `Enviar` de esa candidata exacta usando el runbook aprobado; conservar imagen previa, verificar Swagger y revertir si falla. | Sólo el paquete y destino identificados. Sin SQL/migración, `.env.dev`, Azure, producción, commit/push ni otro servicio/destino. |
