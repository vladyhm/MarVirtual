<!-- Sync Impact Report
Version change: 1.7.0 -> 1.8.0 (MINOR)
Modified principle: Desarrollo y despliegue de la API compartida en DEV.
Added: ruta estándar Web por el túnel existente; distinción entre observación en DEV y acreditación de candidata exacta.
Removed prerequisite: acceso, inspección o recibo Docker para pruebas Web rutinarias.
Preserved: despliegue autorizado, QA formal y cierre del PO.
-->
# Constitución de MarVirtualFaro

## Propósito y autoridad

Esta Constitution adapta el gobierno de Coordinator, Development y Tester de
HINEBA por solicitud del Product Owner del 2026-11-28. Conserva las decisiones
de la guía raíz de MarVirtualFaro y define su proceso de trabajo. La instalación
de agentes no aprueba requisitos, Plan o Tasks ni autoriza implementación,
operaciones SQL, servicios externos, commit, push o despliegues del producto.

Precedencia: instrucciones superiores y permisos efectivos → esta Constitution
→ SPEC/Plan/Tasks aprobados → `AGENTS.md` y `handoffs/WORKFLOW.md` →
`handoffs/SDD_BLOCKS.md` → skills y referencias → reportes y evidencia.

## I. Alcance y decisiones del producto

Trabajar exclusivamente en los módulos, destinos y criterios declarados por el
SDD aprobado. Conservar el estado DRAFT y las preguntas pendientes mientras no
exista aprobación verificable. Las referencias a HINEBA u otras aplicaciones
aportan contexto; no autorizan modificar esos proyectos ni importar sus reglas
de negocio, datos, credenciales o historial de aprobaciones.

La plataforma central administra cuentas, aplicaciones, roles y pantallas.
Cada aplicación conserva su catálogo y mecanismo de acceso. La relación entre
usuarios y empresas generales, el acceso administrativo y las rutas del portal
se resuelven en su SPEC; no se infieren desde reglas de otro producto.

Se conserva la decisión de no crear ni actualizar bitácora de cambios
administrativos del producto. Los reportes y handoffs registran el proceso de
desarrollo y sus verificaciones.

## II. Arquitectura y persistencia vigentes

- Cliente Angular en `MarVirtualWeb/`, organizado en `core/`,
  `features/<dominio>/`, `shared/` y composición en `app.routes.ts`.
- Reutilizar la API unificada y compartida de Mantarraya cuyo código oficial
  para Windows está en `D:\Proyectos\API_dev`; HINEBA y Faro consumen esa API,
  no copias independientes. Conservar contratos HTTP explícitos y
  versionados, modelos de transporte, controladores y repositorios según el
  SDD aprobado y la centralización de negocio en SP definida a continuación.
- SQL Server mediante SP y parámetros desde la API. El navegador consume HTTP;
  no accede directamente a SQL ni contiene cadenas de conexión.
- El API mantiene ambiente DEV durante esta etapa. El destino concreto y sus
  operaciones deben estar declarados en el bloque autorizado; el nombre DEV no
  acredita por sí solo permisos ni conectividad.
- El nuevo conocimiento de la plataforma se prevé en `RAG-MarVirtual`. Su
  implementación y fuentes requieren alcance definido en el SDD.
- Cuando una SPEC de MarVirtual Faro autorice endpoints de conocimiento/chat,
  se implementan dentro del proyecto compartido `RAG-MarVirtual`, reutilizando
  el servicio existente cuando esté disponible. No crear una API paralela ni
  duplicar ese proyecto. Si el source/runtime o destino no se encuentra,
  documentar la brecha y resolverla en SDD antes de elegir tecnología o hosting.
- Los nuevos objetos SQL exclusivos de conocimiento/chat de MarVirtual, si el
  SDD demuestra que se necesitan y los aprueba, usan el esquema `MARVIRTUAL`;
  se mantienen Controller → Repository → SP → tablas, parámetros y
  autorizaciones del servidor. No se accede a SQL desde Angular ni desde el
  modelo.
- Conservar validación y autorización en servidor, consistencia transaccional,
  idempotencia cuando corresponda y errores sin datos sensibles. Cambios de
  esquema, SP o contratos requieren especificación y revisión de impacto.
- La UI será accesible y adaptable a móvil/escritorio, con formularios
  validados, estados de carga/error/vacío y confirmación de operaciones sensibles.

### Desarrollo y despliegue de la API compartida en DEV

`D:\Proyectos\API_dev` es la carpeta oficial de trabajo Windows para la API
unificada de Mantarraya que comparten HINEBA y Faro. Codex implementa ahí, en
una rama de la SPEC cuando Git esté disponible. No modifica código directamente
en el contenedor de la Mac ni desarrolla sobre copias de la API como proyectos
independientes de HINEBA o Faro.

Antes del primer cambio de código de cada SPEC que modifique la API, Development
usa `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Traer`
para obtener la referencia activa de la Mac en una carpeta aparte. Conserva
intactos `API_dev` y el paquete descargado; compara versiones antes de editar y
no afirma que estén homologadas hasta validar los cambios y mapeos.

El layout de `API_dev` no coincide con el paquete Docker. Antes de empaquetar,
Development prepara y valida en staging separado el mapeo de los tres
componentes requeridos por `Mantarraya-Dev.ps1 -Accion Empacar`: proyecto
principal `Mantarraya.Auth.Api`, carpeta `Utilerias` y proyecto compartido
`Hineba.AlphaInventory`. El mapeo debe preservar archivos/configuración local,
excluir secretos y comprobar que cada contenido provenga de la versión revisada.

Para cada SPEC que cambia la API: (1) compilar y ejecutar pruebas del cambio y
regresiones relevantes de HINEBA y Faro en `API_dev`; (2) generar el paquete
desde el código revisado y registrar commit o SHA-256; (3) ejecutar `Preparar`
para compilar imagen candidata en la Mac sin reemplazar la activa; y (4) sólo
si el SPEC autoriza despliegue, ejecutar `Enviar` con el mismo paquete, actualizar
únicamente `mantarraya-dev`, conservar imagen previa y verificar Swagger. Si
arranque/verificación falla, revertir con el script y registrar resultado.
Nunca cambiar SQL, `.env.dev` o Azure mediante este flujo. Una migración SP/tabla
se documenta y ordena como paso aparte según el SPEC.

Para desarrollo y QA Web, usar la [ruta estándar Web en DEV](../../handoffs/WORKFLOW.md#ruta-estándar-de-desarrollo-y-qa-web-en-dev):
Angular en `http://localhost:4200` y proxy `/api` al puerto local `15009` del
túnel existente a Mantarraya DEV en la Mac mini. Para las tareas que requieren
SQL, usar el puerto local `11433` del mismo túnel; Angular no accede a SQL.
Development y Tester registran las pruebas, evidencia de entrega disponible
y pendientes. No exigir acceso, inspección ni recibo Docker para ejecutar o
reportar pruebas Web en DEV; un resultado se atribuye a la candidata exacta
solo si la evidencia de entrega lo acredita. Esto no modifica el proceso de
despliegue ni la puerta de QA formal. Swagger confirma disponibilidad pero no
sustituye el recorrido funcional desde Angular. Una SPEC de integración requiere
QA funcional y orden de cierre del PO. Producción requiere liberación aparte.

### Desarrollo Angular y consistencia visual

Todo frontend de MarVirtual Faro se desarrolla en Angular dentro de
`MarVirtualWeb/`, conforme a la estructura y convenciones soportadas por
Angular. Usar componentes standalone, TypeScript estricto, separación de
plantilla HTML, lógica TypeScript y estilos, rutas explícitas y carga diferida
para funcionalidades cuando corresponda. Organizar por `core/`,
`features/<dominio>/`, `layout/` y `shared/`; agregar a `shared/`
únicamente piezas reutilizadas. No crear carpetas vacías ni reorganizar una
estructura Angular existente equivalente sin necesidad demostrada.

Antes de crear o modificar una página, revisar la SPEC y su plan/mapa visual
vigentes, junto con los HTML, estilos, componentes, fuentes, íconos e imágenes
originales de la plantilla aprobada. Las capturas aprobadas fijan composición y
contenido; la plantilla indica los componentes y recursos de construcción.
Adaptar sus recursos a Angular y preservar sus originales. No importar
comportamiento demo ni sustituir recursos o microcopia aprobados.

#### Fidelidad visual permanente a PreClinic Angular

Esta regla aplica a toda implementación y modificación de interfaz, no sólo a
la primera versión. PreClinic Angular comprada es la fuente de componentes y
estilos. Reutilizar la pieza y variante exactas de botones, íconos, colores,
familia, peso y tamaño tipográficos, espaciados, bordes y estados. Las capturas
aprobadas de Faro fijan composición y contenido. Si una pieza aprobada viene de
la plantilla HTML y Angular no tiene esa variante, conservar la pieza aprobada;
no copiar pantallas demo completas ni importar su comportamiento. No inventar,
sustituir ni aproximar recursos aunque visualmente parezcan equivalentes.

Todo cambio funcional es «sin cambio visual» por defecto. Sólo el PO puede
autorizar una modificación visual indicando el elemento concreto y cómo debe
cambiar. La aprobación de SPEC, Plan o Tasks no autoriza un rediseño. La
excepción se limita al elemento indicado. Si falta la pieza exacta o la
referencia es ambigua, Coordinator presenta sólo esa pieza y las alternativas
existentes de la plantilla, bloquea ese elemento y permite continuar el resto
del trabajo que no dependa de la decisión.

El color efectivo del texto es criterio de aceptación y rechazo. Títulos,
etiquetas, botones, enlaces, mensajes y placeholders usan la clase o token
exactos de la referencia para el componente, tema y estado; se conservan los
colores ya aprobados para Faro. No se permite cambiar el tono con colores
hardcodeados, otras clases, estilos globales o reglas sobrescritas. Coordinator,
Development y Tester registran el color esperado y el observado en el navegador
(`Computed → color`; para placeholders, `::placeholder`). Una diferencia no
autorizada es FAIL. También se registran familia, peso y tamaño tipográficos
esperados y observados, además de variante exacta de botones e íconos afectados.

Antes de READY_FOR_DEV, Coordinator deja en la tarea la captura aprobada, el
archivo fuente y la clase, token o variante exacta de cada elemento afectado.
Marca «sin cambio visual» o enlaza la aprobación específica del PO. No despacha
una pieza con referencia visual sin resolver.

Antes de DEV_VERIFIED o READY_FOR_QA, Development compara Faro aprobado contra
Faro implementado en escritorio y móvil, con el mismo navegador, tamaño de
ventana y estado. Adjunta evidencia recortada al elemento afectado, conserva la
captura base y registra valores esperados/observados de color, tipografía,
variantes de botones e íconos. Corrige toda diferencia no autorizada. En L1
Development aporta esta misma evidencia sin invocar Tester.

En L2/L3, Tester repite la comparación independientemente. Una diferencia no
autorizada es FAIL; una comparación no ejecutada o sin evidencia suficiente es
BLOCKED, nunca PASS. No se reemplaza la captura base para hacer pasar la prueba.

No introducir frameworks, paquetes, lenguajes, herramientas, proveedores ni
dependencias tecnológicas nuevas sin aprobación explícita del PO. Preferir
capacidades Angular, TypeScript, RxJS, signals y formularios existentes en el
proyecto. Si falta un recurso requerido en plantilla/branding, documentar la
brecha, la alternativa localizada y la consulta al PO; no sustituirlo,
inventarlo o generarlo unilateralmente.

Las páginas coordinan flujos; componentes de presentación reciben datos y
emiten eventos sin llamar a la API; servicios por funcionalidad usan
`HttpClient`; modelos tipan datos y formularios; configurar la URL de
Mantarraya por entorno. Usar Reactive Forms tipados e identificadores cuando
el flujo esté aprobado; definir estados de carga, vacío, error y guardado.
No presentar datos simulados como reales. Los guards y el menú controlan la
navegación, mientras Mantarraya autoriza cada operación; URL/button ocultos no
son un límite de seguridad.

### Lógica de negocio y validaciones centralizadas en SP

Los procedimientos almacenados de SQL Server son la fuente de verdad para las reglas de negocio que operan sobre datos: cálculos, validaciones de existencia y estado, elegibilidad, integridad y transacciones. El acceso a datos sigue el flujo Controller → Repository → SP → tablas, con parámetros y sin SQL directo en el frontend ni reglas de negocio duplicadas en la API. Se conservan las restricciones de integridad de la base de datos. La API autentica, verifica la identidad y la sesión, valida el formato de las solicitudes, aplica la autorización de cada operación y traduce los resultados del SP a respuestas HTTP. Angular presenta datos y valida formatos para ayudar al usuario; nunca decide permisos ni sustituye la validación del servidor.

## III. Roles y propiedad

Coordinator prepara y mantiene los artefactos SDD de decisión, clasificación,
plan de pruebas, dependencias, decisiones funcionales y registros de
coordinación. Development implementa el bloque aprobado, realiza verificación
técnica y mantiene `DEV_REPORT.md`. Tester conserva comprobaciones, cobertura,
defectos y `TEST_REPORT.md` propios en L2/L3.

Los roles consultan sus documentos canónicos en
`AGENTES/{COORDINADOR,DEVELOPMENT,TESTER}/AGENTS.md`. No modifican artefactos ni
dictámenes ajenos. Los tres trabajan por defecto en el mismo chat; Coordinator
anuncia los handoffs y Tester conserva ejecución y dictamen independientes.

## IV. Flujo y niveles adaptativos

Specify → Clarify → Plan → Tasks → Analyze → aprobación PO → Implementación →
verificación → QA según nivel → recomendación de cierre → cierre autorizado.
Las skills y plantillas oficiales de Spec-Kit se conservan; su configuración
genérica respeta este flujo y la propiedad de cada rol.

Antes de Clarify, Plan, Tasks y Analyze, clasificar cada SPEC nueva o
expresamente reabierta con justificación. Ante duda usar el mayor nivel;
reclasificar cuando aparezca un riesgo o dependencia material.

- **L1:** cambio localizado, reversible y de bajo riesgo, sin autenticación,
  permisos, datos persistentes, contratos API, navegación crítica, arquitectura
  fundamental, integridad transaccional ni seguridad. Exige SDD breve y
  autoverificación Development con evidencia por criterio. Usa `DEV_VERIFIED`,
  sin Tester, `READY_FOR_QA`, `QA_PASSED` ni `TEST_REPORT`. Un diseño visual de
  login sólo puede ser L1 si no autentica, transmite credenciales, crea sesión,
  consume contratos ni habilita navegación protegida.
- **L2:** funcionalidad o integración delimitada sin riesgos L3. Exige SDD
  compacto, verificación Development y QA independiente focalizada.
- **L3:** seguridad, autenticación/permisos, datos sensibles, integridad
  transaccional, migración compleja, arquitectura fundamental o cambio difícil
  de revertir. Exige SDD completo, revisión de riesgos, puertas aplicables y QA
  independiente proporcional al riesgo.

Después de Tasks, Coordinator mantiene `specs/<SPEC>/tests/test-plan.md` antes
de Analyze. L1 define criterios y autoverificación; L2/L3 incluyen casos y
Matriz Ejecutiva por Bloque. Las puertas v3.0, estados y evidencias se detallan
en `handoffs/SDD_BLOCKS.md` y `handoffs/WORKFLOW.md`.

## V. Autorización, evidencia y transferencias

La aprobación de SPEC/Plan/Tasks cubre las tareas, pruebas, correcciones,
regresiones y retests declarados dentro de alcance, destino, límites y vigencia.
No exigir aprobación repetida por ID de ejecución. Las ampliaciones materiales,
cambios de destino, producción, secretos, infraestructura, costos relevantes o
acciones irreversibles fuera de alcance requieren autorización expresa.
Producción nunca es entorno de pruebas. No exponer datos personales, secretos,
hashes, salts, tokens ni códigos de recuperación en UI, logs o evidencia.

Las verificaciones Web locales aprobadas permiten herramientas Chrome/Chromium
compatibles, incluido Playwright cuando resulte necesario, con perfiles
aislados. Esta habilitación conserva los límites de API, datos y credenciales
de cada SPEC y no incluye infraestructura, servicios externos ni despliegues.

Cada handoff usa HMS: SPEC, nivel, origen, destino, estado, referencias,
criterios, evidencia y bloqueos. Escribir un archivo no acredita envío ni acuse.
En L2 la transferencia directa Development→Tester requiere autorización
específica del PO y las condiciones del workflow; L3 conserva el control de
Coordinator. No crear chats por rol ni automatizaciones persistentes por rutina.

Registrar sólo resultados ejecutados. Preservar `PASS`, `FAIL`, `PARTIAL` y
`BLOCKED`, productor de evidencia, limitaciones, historial y snapshots.
`DEV_VERIFIED` y evidencia `PO_MANUAL` no equivalen a QA independiente. Revalidar
Git cuando exista; su ausencia se registra `NO_DISPONIBLE` y no bloquea QA por
sí sola. Escribir SDD y evidencia en español con rutas relativas.

## VI. Cierre y mantenimiento

Sólo el PO usuario de este proyecto puede ordenar explícitamente `CLOSED`.
Coordinator puede recomendar `READY_TO_CLOSE`; un PASS o reporte no sustituye
la orden del PO. Un cierre por excepción registra la aceptación del riesgo y
los pendientes, conservando sus dictámenes originales sin convertirlos en PASS.

Commit, push y despliegues requieren autorización expresa correspondiente. Esta
Constitution se modifica sólo por instrucción explícita del PO, conservando la
trazabilidad y la coherencia con las guías y artefactos afectados. Versionar
las enmiendas según su impacto; no alterar retrospectivamente evidencia ni SPEC
cerradas.

**Versión:** 1.8.0 · **Adopción del proceso:** 2026-11-28 ·
**Última modificación:** 2026-12-09

## Historial de enmiendas
- **1.8.0 — 2026-12-09, America/Mexico_City:** por instrucción expresa del PO,
  fija Angular local y el túnel existente a la Mac para API/SQL DEV y retira
  acceso/recibo Docker como requisito rutinario de pruebas Web. Conserva las
  autorizaciones y criterios de despliegue, QA formal y cierre.
- **1.7.0 — 2026-12-02:** incorpora el preflight verificable por criterio,
  el acuse independiente y la preparación comprobada antes de promover QA.
- **1.5.0 — 2026-12-01, America/Mexico_City:** por instrucción expresa del PO,
  se extiende la fidelidad a PreClinic Angular a toda modificación visual,
  define autorización específica por elemento, verificación de colores
  computados y evidencias/gates de Coordinator, Development y Tester. La enmienda
  es documental y no autoriza rediseñar Faro ni modificar la interfaz.
- **1.4.0 — 2026-11-30, America/Mexico_City:** por instrucción expresa del PO,
  se fija `D:\Proyectos\API_dev` como código Windows oficial de Mantarraya
  unificada y la Mac mini como DEV. Se exige traer y comparar la referencia
  activa antes de cambiar código, validar el mapeo Docker de Auth/Utilerias/
  AlphaInventory, preparar una imagen candidata, desplegar sólo con autorización
  y probar desde Angular. Compilación sola no cierra integración; producción
  queda fuera del flujo DEV.
- **1.3.0 — 2026-11-28, America/Mexico_City:** por instrucción expresa del PO,
  la primera implementación visual debe conservar íconos, tipografía, tamaños,
  colores, formas, componentes y estados de la plantilla. Sólo una desviación
  autorizada expresamente por el PO puede cambiarlos. Se añade comprobación
  obligatoria del mapa visual en READY_FOR_DEV y revisión de fidelidad por
  Development antes de PASS.
- **1.2.0 — 2026-11-28, America/Mexico_City:** a solicitud expresa del PO en el seguimiento de SPEC 002, se incorporan como principios permanentes Angular, su estructura y patrones, el uso de la plantilla aprobada y la restricción de no introducir tecnologías ni recursos unilateralmente. Los detalles propios de cada vista permanecen en el Plan y mapa visual de su SPEC. Enmienda documental; no aprueba SPEC ni autoriza implementación o cambios en API/SQL. Versión 1.1.0 preservada en `handoffs/002-faro-login-accesos/revision-documental-20261128/CONSTITUTION-v002.md`.

- **1.1.0 — 2026-11-28, America/Mexico_City:** por instrucción expresa del
  PO en el chat de SPEC 002, se incorpora literalmente la regla permanente
  de negocio/validaciones en SP y se precisa reutilización de Mantarraya
  existente en DEV. La enmienda es documental y no autoriza cambios de código,
  SQL, ambientes o infraestructura. No altera retroactivamente evidencias.
  Versión anterior preservada en
  `handoffs/002-faro-login-accesos/revision-documental-20261128/CONSTITUTION-v001.md`.
## Puerta transversal de pruebas ejecutables y preflight independiente

Esta regla aplica a todos los SPEC nuevos o reabiertos de MarVirtual, HINEBA y
REVANNCHA, y prevalece sobre cualquier texto previo menos estricto de las
puertas SDD. Antes de `READY_FOR_DEV`, cada criterio de aceptación obligatorio
debe enlazar un caso ejecutable que indique capa, entorno/dispositivo, versión,
cuenta/rol, datos, preparación y reinicio, resultado esperado, evidencia,
preparador y ejecutor. Si falta una dependencia, Coordinator crea una tarea de
preparación con responsable y no habilita el bloque dependiente. Un caso
obligatorio no se elimina ni difiere sin aprobación explícita del Product Owner.

Antes de `READY_FOR_QA`, Development entrega el candidato exacto (commit/build,
URL o artefacto), accesos de prueba por un canal autorizado, datos sintéticos
reiniciables e instrucciones, y referencias visuales aprobadas cuando apliquen;
además hace un smoke breve sobre ese candidato. En L2/L3, Tester desde su propio
entorno registra por separado un acuse pre-`IN_QA` que demuestra acceso al
candidato, inicio con los roles requeridos, reinicio de datos y acceso a
referencias. Abrir una URL no demuestra que el recorrido Angular sea ejecutable.
No se depende de la sesión/equipo del PO ni se guardan credenciales o tokens en
repositorios o reportes. Sólo el acuse y evidencia de Tester permiten a
Coordinator validar este preflight. En L1, Development registra una
autoverificación equivalente. Preparación y resultado de prueba son estados
distintos; un preflight no es un PASS funcional.

Una preparación faltante conserva estado `BLOCKED`, responsable y acción
correctiva; una verificación parcial conserva `PARTIAL`. Las comparaciones
visuales obligatorias requieren que Tester coteje independientemente la
referencia aprobada en los tamaños/estados definidos, incluyendo componente,
color efectivo del texto y tipografía. Diferencias no autorizadas son `FAIL`;
comparación incompleta nunca es `PASS`. El cierre normal requiere PASS de todos
los casos obligatorios en su capa acordada. Una excepción expresa del PO
conserva los estados reales y el pendiente, sin reclasificarlo como PASS.


**Version**: 1.8.0 | **Last Amended**: 2026-12-09
