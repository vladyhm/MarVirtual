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
- Reutilizar la API existente de Mantarraya en `API/Mantarraya.Auth.Api/`,
  en DEV; no crear una API paralela. Conservar contratos HTTP explícitos y
  versionados, modelos de transporte, controladores y repositorios según el
  SDD aprobado y la centralización de negocio en SP definida a continuación.
- SQL Server mediante SP y parámetros desde la API. El navegador consume HTTP;
  no accede directamente a SQL ni contiene cadenas de conexión.
- El API mantiene ambiente DEV durante esta etapa. El destino concreto y sus
  operaciones deben estar declarados en el bloque autorizado; el nombre DEV no
  acredita por sí solo permisos ni conectividad.
- El nuevo conocimiento de la plataforma se prevé en `RAG-MarVirtual`. Su
  implementación y fuentes requieren alcance definido en el SDD.
- Conservar validación y autorización en servidor, consistencia transaccional,
  idempotencia cuando corresponda y errores sin datos sensibles. Cambios de
  esquema, SP o contratos requieren especificación y revisión de impacto.
- La UI será accesible y adaptable a móvil/escritorio, con formularios
  validados, estados de carga/error/vacío y confirmación de operaciones sensibles.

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

**Versión:** 1.1.0 · **Adopción del proceso:** 2026-11-28 ·
**Última modificación:** 2026-11-28

## Historial de enmiendas

- **1.1.0 — 2026-11-28, America/Mexico_City:** por instrucción expresa del
  PO en el chat de SPEC 002, se incorpora literalmente la regla permanente
  de negocio/validaciones en SP y se precisa reutilización de Mantarraya
  existente en DEV. La enmienda es documental y no autoriza cambios de código,
  SQL, ambientes o infraestructura. No altera retroactivamente evidencias.
  Versión anterior preservada en
  `handoffs/002-faro-login-accesos/revision-documental-20261128/CONSTITUTION-v001.md`.
