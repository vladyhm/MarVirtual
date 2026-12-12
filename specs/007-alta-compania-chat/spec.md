# SPEC 007 — Alta de compañía desde el chat de Faro

**Creación/revisión:** 2026-12-07 · America/Mexico_City (UTC−06:00).  
**Estado HMS:** IN_DEVELOPMENT; el paquete tiene aprobación PO-007-DEV-011 y los bloques conservan sus gates técnicos. T040 de acceso QA Dev-only queda autorizada por PO-007-DEV-018 y pasa por Analyze antes de código. T002 render/foco y T004 continúan como gates para aceptación visual y trabajo SQL/API dependiente. Por PO-030, la comprobación Google de T003 queda fuera de alcance/no ejecutada y no bloquea cierre; los criterios de autenticación/autorización de Faro no cambian.
**Nivel:** **L3**, por autorización de escritura, persistencia, unicidad y confirmación transaccional.  
**Rama observada:** `main`; HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; no se creó rama.  
**Entrada:** solicitud del PO «Alta de Compañía desde el chat de Faro» y corrección posterior de las cinco cajas. La SPEC fue aprobada por el PO para ejecución conforme a Plan/Tasks; los gates SDD y las condiciones de cada tarea siguen vigentes.

## Aclaraciones

### Sesión 2026-12-07 · America/Mexico_City

- **Q-001:** ¿Quién podrá iniciar y confirmar el alta de compañías desde Faro? → **Respuesta PO:** «Todos los que tengan acceso al CHAT». El permiso de alta corresponde al mismo acceso vigente al chat, revalidado en servidor al iniciar y confirmar; no se exige un permiso adicional ni se amplía quién puede acceder al chat.
- **Q-002:** ¿Quién será el responsable funcional del catálogo de compañías generales de Faro? → **Respuesta PO:** «No inventes nuevos ROLES solo ponle PO». Responsable funcional: **PO**. Es una responsabilidad del proceso SDD, no un rol/permiso nuevo del producto. El Plan define el mecanismo propuesto de alta en la API compartida y SP, cubierto por la aprobación PO-007-DEV-011; su implementación aún depende de los gates técnicos.
- **Q-003:** ¿Confirmas las reglas propuestas de código/nombre obligatorios, límites 50/100, recorte de espacios extremos, conservación de escritura, alta activa y unicidad del catálogo? → **Respuesta PO:** «Si, solo que ni codigo ni nombre se pueden repetir». Se confirman las reglas propuestas y se exige unicidad independiente de **Code y Name**, incluyendo activos/inactivos, bajo la comparación actual que ignora mayúsculas y distingue acentos. Name deja de ser repetible; el Plan debe resolver su protección de concurrencia y el impacto sobre datos existentes.
- **Q-004:** ¿Qué texto debe mostrar Faro al incorporar el alta de compañías? → **Respuesta PO:** «Usar los dos textos propuestos (Recomendado)». Se aprueban específicamente «Consultas y alta de compañías · Sin cambios automáticos» para el chat y «Alta desde el chat» para la caja Compañías, conservando sus estilos.

## Escenarios de usuario y aceptación

### Objetivo, alcance y referencias vigentes

Una persona con acceso autorizado vigente al CHAT podrá registrar una compañía mediante conversación guiada y confirmación humana sobre código y nombre. El registro no asigna aplicaciones ni accesos.

La corrección posterior del PO **sustituye el botón «+» azul independiente**. Compañías, Aplicaciones, Pantallas, Roles y Usuarios adoptan el recuadro de icono verde de Usuarios, con un «+» verde **debajo del icono y dentro del recuadro**, ubicación confirmada por el PO. Dispositivos queda fuera de la homologación y se conserva. El cambio se limita a esos recuadros; badges de referencias, textos, relaciones y contenedores conservan su diseño vigente, salvo la microcopia pendiente D-004.

Solo Compañías puede iniciar el alta. Los otros cuatro «+» son reservas visuales sin alta habilitada, sin comando ni petición de escritura. La composición se diseña para reutilizarla por entidad; mostrar el glifo no habilita una operación.

**Confirmación expresa del PO — 2026-12-07, America/Mexico_City:** «Solo Compañias funcionara para este SPEC» (PO-007-SCOPE-004). Se confirma el alcance de alta exclusivo de Compañías: los «+» de Aplicaciones, Pantallas, Roles y Usuarios quedan sin acción. Las consultas y referencias existentes de SPEC006 mantienen su funcionamiento; la restricción no las deshabilita.

Quedan fuera edición, baja o reactivación de compañías, otras altas y asignación de aplicaciones, usuarios, roles o permisos. No se introduce una bitácora de cambios administrativos.

### Acceso de prueba para DEV (no es función de alta)

Por decisión PO-007-DEV-018, Faro DEV puede presentar un formulario de invitado
para la identidad sintética A-CHAT, basado en el acceso normal de HINEBA y
personalizado para ELFARO. A-CHAT se autentica mediante el contrato común y
conserva la sesión y autorización normales. «Invitado» no significa acceso
anónimo ni usa la rama API `GUEST`. La superficie de prueba no se incluye en
Release; el login existente de Release y la API compartida no se modifican. Este
acceso solo habilita la validación DEV y no amplía el alcance funcional de
Compañías. No se ejecuta el SP de alta durante la validación del login.

- [Diagrama original del PO](references/flujo-propuesto-po.png): referencia funcional, completada aquí para borrador, vigencia, concurrencia y errores.
- [Corrección visual del PO](references/cajas-verdes-po.png): referencia de los cinco recuadros; las anotaciones rojas no son colores de producto.
- [Fuentes exactas de iconos y botones](references/elementos-visuales.md).
- [Evidencia del catálogo y permiso](references/catalogo-permiso-escritura.md).

Las imágenes son referencias aportadas por el PO. Prevalecen sus instrucciones textuales vigentes; el diagrama no acredita permisos ni autoriza destinos.

### US1 — Preparar el comando desde Compañías (P1)

Como persona que usa Faro, quiero iniciar el alta desde Compañías y decidir cuándo enviar el comando.

**Valor:** conserva el control del borrador y utiliza las cajas existentes.  
**Prueba independiente:** activar Compañías con ratón y teclado y observar borrador y contadores de solicitudes.

1. **Dado** el campo vacío, **cuando** se activa el «+» integrado de Compañías, **entonces** el campo contiene exactamente `Dar de alta una compañía`, recibe foco y no se envía ni guarda nada por esa acción.
2. Si el campo ya contiene exactamente ese comando, repetir la activación no duplica el texto ni envía.
3. Si hay un borrador distinto no vacío, conserva su texto íntegro y avisa: «Tienes un borrador. Vacía el campo si deseas preparar “Dar de alta una compañía”». No reemplaza ni agrega texto automáticamente. Una vez vacío, otra activación prepara el comando.
4. El disparador integrado y la acción de insertar una referencia son independientes: activar uno no activa el otro ni cambia las selecciones.
5. También puede escribirse manualmente el comando. El chat toma el control únicamente al pulsar Enviar mediante su mecanismo explícito vigente.
6. Las otras cuatro cajas muestran el «+» verde como no disponible para alta. Dispositivos conserva su diseño y comportamiento.

### US2 — Capturar y corregir código y nombre (P1)

Como persona autorizada, quiero que Faro solicite los datos necesarios, explique los errores y conserve lo válido.

**Valor:** evita registros incompletos y recaptura innecesaria.  
**Prueba independiente:** comando con cuentas autorizada/no autorizada, datos faltantes y códigos sintéticos duplicados.

1. Antes de capturar, el servidor verifica sesión y autorización vigente de acceso al CHAT según Q-001. Toda persona que conserve ese acceso puede iniciar el alta. Sin acceso, explica la denegación y no inicia la operación.
2. Con permiso, solicita código y nombre. Una referencia seleccionada no completa silenciosamente los datos de la compañía nueva.
3. Si falta código, lo solicita y conserva el nombre válido; si falta nombre, lo solicita y conserva el código válido.
4. Si el código ya existe, pide corregirlo y conserva el nombre válido. Si el nombre ya existe, pide otro nombre y conserva el código válido. Comprueba ambos campos de manera independiente entre compañías activas/inactivas, sin reactivar ni editar el registro encontrado.
5. Con ambos datos válidos y código disponible, muestra un resumen inequívoco con ambos campos y «Aceptar alta» / «Rechazar alta». Mostrar el resumen no crea la compañía.

### US3 — Aceptar o rechazar el resumen vigente (P1)

Como persona autorizada, quiero aceptar exactamente los datos que veo o cancelar antes del guardado.

**Valor:** exige decisión humana y evita confirmar una versión anterior.  
**Prueba independiente:** aceptar, rechazar, corregir datos y activar una confirmación anterior sobre fixtures aislados.

1. «Aceptar alta» corresponde solo al resumen vigente de esa persona y conversación; no toma datos ocultos de las cajas de referencias.
2. Cambiar código o nombre invalida inmediatamente la confirmación anterior. Tras validar los nuevos datos, presenta un resumen nuevo.
3. «Rechazar alta» cancela la propuesta pendiente con cero altas y cero asignaciones. No borra el historial existente del chat.
4. Antes de escribir, el servidor revalida sesión, permiso actual, datos, unicidad, vigencia y correspondencia del resumen.
5. Un resumen cancelado, reemplazado, de otra persona/conversación o recuperado como histórico no permite guardar. Salir, recargar o cerrar sesión exige un nuevo resumen antes de aceptar; abrir historial no ejecuta acciones.
6. Un texto del usuario o del modelo equivalente a «sí» no sustituye la activación humana explícita de «Aceptar alta» sobre el resumen vigente.

### US4 — Obtener un resultado real, único y sin accesos asociados (P1)

Como persona autorizada, quiero conocer el resultado real y reintentar sin duplicar la compañía.

**Valor:** preserva integridad y evita éxitos falsos.  
**Prueba independiente:** aceptación normal, doble activación, pérdida de respuesta, colisión concurrente y error de persistencia.

1. Una aceptación válida crea exactamente una compañía en el catálogo oficial con los datos confirmados y sin asignaciones.
2. Solo tras confirmar el guardado muestra «Compañía Logística del Norte (NORTE) registrada. No se asignaron aplicaciones ni accesos», sustituyendo los datos por los realmente confirmados.
3. Un doble clic o reintento de la misma aceptación recupera el resultado de la misma operación y no crea otra fila. Cambiar el contenido impide reutilizar la aceptación anterior.
4. Si otro operador ocupa el código entre validación y aceptación, rechaza la nueva alta y solicita otro código, conservando el nombre.
5. Durante el guardado se impiden nuevas activaciones de Aceptar/Rechazar. Una cancelación tardía no se presenta como «sin guardar» si la aceptación ya se procesó; no se incluye deshacer ni baja.
6. Ante error informa el motivo funcional sin secretos y no muestra éxito. Si la respuesta se pierde y el resultado es incierto, lo comunica y conserva la misma identidad de operación para cualquier reintento.

### Casos límite

- Con borrador al límite vigente de 2.000 caracteres, el «+» conserva el texto y avisa. La inserción de referencias mantiene sus reglas actuales sin truncado.
- Vacíos, espacios, Unicode y longitudes siguen Q-003 y la metadata DEV comprobada: 50/100 unidades UTF-16, recorte U+0020, comparación CI_AS, sin truncado. Se prueban límites y colisiones de código y nombre; el harness no sustituye el esquema oficial.
- Dos operaciones distintas con el mismo código o con el mismo nombre, incluso concurrentes: máximo una fila; sin editar ni reactivar la existente.
- Permiso revocado después del resumen: denegación al aceptar.
- Manipular datos, versión de resumen, persona o campos de acceso no concede autorización.
- Una consulta habitual durante la propuesta no es una aceptación. Iniciar otra alta invalida la propuesta anterior y exige un nuevo resumen.
- Un fallo conserva el dato válido y nunca se transforma en éxito por inferencia del modelo, recepción de HTTP o coincidencia de nombre.

## Requisitos

### Requisitos funcionales

- **FR-001:** Homologar los cinco recuadros de icono al diseño verde de Usuarios y añadir el «+» verde debajo del icono dentro del marco; conservar Dispositivos.
- **FR-002:** Hacer reutilizable esa composición por entidad, manteniendo solo Compañías operativa para alta.
- **FR-003:** Con campo vacío, preparar exactamente `Dar de alta una compañía`, devolver foco y no realizar envío, llamada remota ni persistencia por esa activación.
- **FR-004:** Conservar un borrador distinto y mostrar el aviso de US1; no sobrescribirlo ni mezclarlo con el comando. Repetir el comando preparado no lo duplica.
- **FR-005:** Separar alta, selección, inserción de referencias y envío explícito; preservar las seis selecciones y sus reglas vigentes.
- **FR-006:** Permitir iniciar y confirmar el alta a todas las personas con acceso autorizado vigente al CHAT, sin permiso adicional. Revalidar ese acceso en servidor antes de capturar; no derivarlo del icono, de una ficha o de la IA ni ampliar el acceso al chat.
- **FR-007:** Solicitar código y nombre y conservar individualmente el dato válido ante correcciones.
- **FR-008:** Código y nombre obligatorios; recortar espacios extremos y conservar la escritura e interiores ingresados. Code máximo 50 y Name máximo 100 unidades UTF-16 según nvarchar(50/100) real; no truncar. Alta con IsActive=true. Aplicar la comparación SQL_Latin1_General_CP1_CI_AS vigente, sin distinguir mayúsculas y distinguiendo acentos.
- **FR-009:** Código y nombre deben ser únicos de forma independiente entre todas las compañías, incluidas inactivas. Ante colisión de un campo, conservar el otro si es válido. El listado de activos no basta; no editar ni reactivar registros existentes. Name requiere una protección de unicidad aún no existente en la base, que el Plan debe especificar antes de implementar.
- **FR-010:** Mostrar código y nombre inequívocos en un resumen antes de habilitar confirmación.
- **FR-011:** Vincular la confirmación a persona, conversación, datos y versión de resumen; rechazar confirmaciones antiguas, canceladas, alteradas o ajenas.
- **FR-012:** Invalidar el resumen anterior ante cualquier cambio de datos y presentar el nuevo resumen validado antes de aceptar.
- **FR-013:** «Rechazar alta» cancela la propuesta pendiente sin crear compañías ni asignaciones.
- **FR-014:** Al aceptar, revalidar en servidor sesión y autorización actual de acceso al CHAT según Q-001, datos, unicidad y resumen vigente; si el acceso fue revocado, no escribir.
- **FR-015:** Garantizar atomicidad y unicidad independiente de código y nombre bajo concurrencia; un fallo no deja compañía parcial ni asociaciones. No modificar registros existentes para resolver duplicados durante la migración.
- **FR-016:** Garantizar idempotencia de la misma aceptación: doble activación y reintento no crean segunda fila y recuperan el mismo resultado confirmado.
- **FR-017:** Impedir Aceptar/Rechazar durante el guardado y representar el resultado real de una carrera entre acciones, sin afirmar cancelación después del commit.
- **FR-018:** Mostrar éxito solo tras confirmación real de persistencia; comunicar incertidumbre si se pierde la respuesta.
- **FR-019:** Crear solo la compañía; no escribir CompanyApplications, membresías, usuarios, roles, pantallas, permisos o dispositivos, ni admitir asignaciones como datos de negocio del alta.
- **FR-020:** La IA puede guiar y explicar. Autorización, validación y escritura son operaciones deterministas de servidor tras confirmación humana; el modelo no recibe acceso SQL ni decide permisos.
- **FR-021:** Usar el catálogo y mecanismo de escritura acreditados y aprobados por su responsable. Si destino, autoridad o permiso no se acreditan, bloquear escritura.
- **FR-022:** Reutilizar para Aceptar/Rechazar el marcado, clases y cascada originales PreClinic indicados abajo, con foco, hover y disabled nativos; no recrearlos con CSS.
- **FR-023:** Dar al disparador integrado el nombre accesible exacto «Dar de alta una compañía», Enter/Espacio, foco perceptible y control de propagación sin submit accidental. Los glifos son decorativos para lectores de pantalla.
- **FR-024:** Mostrar los otros cuatro «+» como no disponibles, sin alta, comando ni falsa acción habilitada; sus iconos conservan el verde acordado.
- **FR-025:** Conservar historial, consultas, contexto y selección/inserción de SPEC006. Recuperar mensajes nunca reejecuta una confirmación.
- **FR-026:** Mantener secretos y detalles sensibles fuera de UI, mensajes, logs y evidencia; usar errores funcionales seguros.
- **FR-027:** Verificar escritorio/móvil con las referencias y candidato exacto; Tester conserva comprobación y dictamen propios L3.
- **FR-028:** Preparar cuentas, datos sintéticos, reset, fallos controlados y regresiones reproducibles antes de QA, sin sesión del PO.
- **FR-029:** Sustituir únicamente las dos microcopias aprobadas por Q-004: chat «Consultas y alta de compañías · Sin cambios automáticos» y Compañías «Alta desde el chat», conservando clases y estilo existentes.

### Entidades principales

- **Compañía general:** identidad oficial, código de negocio y nombre únicos independientemente, estado inicial activo; la identidad interna no es el código. La unicidad nueva de Name se exige por Q-003, aunque la base actual todavía no la impone.
- **Propuesta de alta:** código/nombre en captura, persona y conversación; no es una compañía persistida ni asigna accesos.
- **Resumen vigente:** versión validada de ambos campos; editar o cancelar invalida su confirmación.
- **Operación de confirmación:** identidad estable de una aceptación para recuperar su resultado sin duplicación. Contrato y mecanismo se definirán en Plan; no son capacidad de alta acreditada actualmente.

### Catálogo oficial, responsable y mecanismo de escritura

| Aspecto | Evidencia disponible | Condición para escritura |
|---|---|---|
| Catálogo Faro | `security.GeneralCompanies`: `Id`, `Code`, `Name`, `IsActive`; metadata histórica de SPEC005 y lectura del script `../API_dev/DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql:23` | Revalidar esquema y unicidad en DEV antes del bloque dependiente |
| Vínculos | `security.CompanyApplications` es asociación separada, no autorización de usuarios por compañía | Cero altas de relaciones |
| Responsable funcional | **PO**, confirmado por Q-002; sin crear roles o permisos nuevos | El PO valida reglas y mecanismo propuesto en el paquete SDD |
| Permiso del chat y alta | Q-001 autoriza funcionalmente el alta a todas las personas con acceso vigente al CHAT; la política técnica actual es `RagMarVirtualAdmin`, con revalidación por SP | Reutilizar la autorización vigente de chat al iniciar/confirmar; no agregar un permiso de alta ni ampliar el acceso al chat |
| Escritura general | No se localizó SP, endpoint o contrato de alta general en las fuentes estáticas revisadas | Acreditar uno autorizado o aprobar su definición en SDD; no inferir inventario actual DEV |
| Alta REFA encontrada | `/api/rag/data/create-company` → `REFA.CreateCompany` → `REFA.Companies` | Fuera de alcance; no es sustituto |

La API oficial sigue en `../API_dev`, compartida por HINEBA/Faro. La futura integración se propone en DEV Mac mini y `MarVirtualDb_Dev`, sujeta al alcance aprobado, con Angular → API compartida → Repository → SP → catálogo. No se introduce SQL en Angular, API paralela, grants o asignación de permisos. Nombres/firma de escritura, impacto y reversión se resolverán en Plan tras acreditar autoridad; no son contratos aprobados por este borrador.

### Referencia visual vigente

| Elemento | Fuente exacta y clase | Regla |
|---|---|---|
| Cinco recuadros verdes | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss`, `.entity-icon` y `.entity-icon.green`; instancia Usuarios en `.component.ts` | Marco 32×32 px, borde 1 px, radio 6 px; fondo `#ECFDF5`, borde `#A7F3D0`, icono `#047857`. Homologar también la geometría compacta actual de Compañías |
| «+» integrado | `Plantilla/angular/src/app/features/pages/nurse-modules/messages/messages.component.html:31`, glifo `ti ti-plus`; `Plantilla/angular/src/assets/icons/tabler-icons/tabler-icons.css:18036` | Verde del icono de Usuarios, debajo del icono dentro del marco, sin botón independiente. Preparación visual fijará ajuste y foco exactos |
| «Aceptar alta» | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html:55`, `button type="button" class="btn btn-outline-success"` | Outline Success original, borde/texto verde nativos |
| «Rechazar alta» | Mismo archivo, línea 53, `button type="button" class="btn btn-outline-primary"` | Outline Primary original, borde/texto azul; no Danger |

El Primary sólido Default de la línea 31 del catálogo de botones fue localizado y queda sustituido para el disparador por la instrucción posterior del PO. Las confirmaciones conservan sus variantes originales. Estos valores identifican fuentes: no son CSS para reescribir. El anexo fija cascada, estados, tipografía y diferencias actuales de Faro; todavía no hay cotejo visual ejecutado.

### Diagrama propuesto

```mermaid
flowchart TD
  A["+ integrado de Compañías"] --> B{"¿Campo vacío o comando ya preparado?"}
  B -->|No| W["Avisar y conservar borrador"]
  B -->|Sí| C["Preparar Dar de alta una compañía; sin enviar ni guardar"]
  C --> D["La persona pulsa Enviar"]
  D --> E{"¿Sesión y permiso de alta válidos?"}
  E -->|No| N["Denegar alta; sin guardar"]
  E -->|Sí| F["Solicitar código y nombre"]
  F --> G{"¿Datos válidos y código disponible?"}
  G -->|No| H["Explicar corrección y conservar dato válido"]
  H --> F
  G -->|Sí| I["Resumen vigente: código y nombre"]
  I --> J{"Acción humana"}
  J -->|Cambiar datos| K["Invalidar confirmación anterior"]
  K --> F
  J -->|Rechazar alta| L["Cancelar propuesta; sin guardar"]
  J -->|Aceptar alta| M["Servidor revalida permiso, datos, resumen e idempotencia"]
  M --> O{"¿Operación válida?"}
  O -->|No| P["Informar motivo; no mostrar éxito"]
  O -->|Sí| Q["Registrar una única compañía de forma atómica"]
  Q --> R{"¿Guardado confirmado?"}
  R -->|No o incierto| P
  R -->|Sí| S["Compañía registrada; sin aplicaciones ni accesos"]
```

El reintento conserva la misma operación; no reinicia un alta para eludir un resultado incierto. El diagrama no concede permiso.

### Conversación de ejemplo

Los nombres son ilustrativos: no se insertaron ni constituyen fixtures.

> **Usuario:** Dar de alta una compañía  
> **Faro:** ¿Cuál es el código y el nombre de la compañía?  
> **Usuario:** Código: NORTE | Nombre: Logística del Norte  
> **Faro:** Vas a registrar Logística del Norte con el código NORTE. ¿Confirmas el alta?  
> [ Aceptar alta ] [ Rechazar alta ]  
> **Faro, solo tras confirmar el guardado:** Compañía Logística del Norte (NORTE) registrada. No se asignaron aplicaciones ni accesos.

- **Falta nombre:** «Conservo el código NORTE. ¿Cuál es el nombre de la compañía?»
- **Código duplicado:** «El código NORTE ya existe. Conservo el nombre Logística del Norte. Indica otro código». No revela otros datos del registro existente.
- **Nombre duplicado:** «El nombre Logística del Norte ya existe. Conservo el código NORTE. Indica otro nombre».
- **Sin permiso:** «Tu sesión no tiene permiso para dar de alta compañías. No se guardó ninguna compañía».
- **Rechazo previo al guardado:** «Alta cancelada. No se registró ninguna compañía».
- **Error confirmado antes de persistir:** «No fue posible registrar la compañía. [Motivo funcional seguro]. No se confirmó el alta».
- **Respuesta perdida:** «No fue posible confirmar el resultado del alta. El reintento verificará la misma operación».

### Pruebas de aceptación propuestas

**Definición documental:** no se ejecutaron pruebas funcionales 007. Aún no hay candidato, fixture ni dictamen QA del alta.

Preparación común antes del bloque dependiente:

- **Entorno/versiones:** Angular local `http://localhost:4200`, proxy `/api` hacia DEV `127.0.0.1:15009`; SQL solo por API/SP y verificaciones técnicas autorizadas. Registrar build/SHA/paquete/imagen y navegador aislado exactos. Cotejo 1440×900 y 390×844, escala 100 %, mismo estado.
- **Cuentas:** A-CHAT con acceso autorizado al CHAT, que también permite alta según Q-001; A-SIN-CHAT autenticada pero sin autorización para el CHAT; sesión vencida y acceso al CHAT revocado después del resumen. Cuentas sintéticas y acceso por canal privado, sin sesión del PO. No existe una cuenta con chat autorizado pero sin alta bajo esta regla.
- **Datos:** F-NUEVA con código/nombre reservados únicos por ejecución; F-DUP-A/F-DUP-I y F-NAME-DUP-A/F-NAME-DUP-I existentes activa/inactiva para colisiones independientes; F-ERROR con fallo aislado y pérdida de respuesta tras commit; F-006 con referencias sintéticas de las seis entidades. No usar NORTE si existe ni alterar filas reales.
- **Preparación/reset:** Developer entregará Load/Verify/Reset o pasos revisados equivalentes, limitados a identidades sintéticas propias con guardas de colisión. Registrar antes/después compañía y relaciones por conteos/identidades sintéticas, sin exportar usuarios ni secretos. Datos mutables compartidos se prueban secuencialmente, salvo concurrencia explícita.
- **Ejecutores/evidencia:** Developer prepara y ejecuta smoke. Tester reproduce preparación desde su entorno y realiza los casos; recortes/computed, contadores, respuestas saneadas e invariantes de persistencia. Toda dependencia faltante requiere preparación previa con responsable; no equivale a PASS ni permite eliminar el caso.

| Caso | Requisitos | Capa mínima / escenario | Resultado esperado |
|---|---|---|---|
| AC-007-01 | FR-001,023,029 | Angular, dos tamaños: cinco marcos/iconos, «+» debajo dentro y textos Q-004; cotejo Usuarios/captura PO | Misma geometría/paleta, foco y nombre accesible de Compañías; textos exactos; Dispositivos conservado |
| AC-007-02 | FR-022,027 | Angular contra PreClinic: Aceptar/Rechazar normal, hover, foco y disabled | Variante, color efectivo, fuente renderizada/peso/tamaño y estados originales; sin Danger |
| AC-007-03 | FR-003,023 | Angular: Compañías con campo vacío, ratón/Enter/Espacio | Comando exacto, foco, cero envíos/HTTP/escrituras por activación |
| AC-007-04 | FR-004 | Angular: borrador distinto y comando ya preparado | Aviso y borrador intacto; comando idéntico no se duplica |
| AC-007-05 | FR-002,024 | Angular/API: otros cuatro «+» y tentativa de otra entidad | Otras altas no habilitadas; cero comandos de alta y filas |
| AC-007-06 | FR-006 | API/Angular: A-SIN-CHAT y sesión inválida envían comando; A-CHAT como control positivo | Sin acceso al CHAT se deniega antes de captura y hay cero altas; con acceso vigente puede iniciar sin permiso adicional |
| AC-007-07 | FR-007,008 | Conversación: falta código, luego falta nombre | Pide lo faltante, conserva lo válido; cero altas |
| AC-007-08 | FR-008 | API/SP y Angular: límites, espacios y formato según D-003 | Rechaza inválidos sin truncar ni normalización no aprobada |
| AC-007-09 | FR-009 | API/SP y Angular: código repetido y nombre repetido, cada uno activo/inactivo y con variaciones CI_AS | Identifica el campo repetido y conserva el otro válido; sin editar/reactivar/insertar |
| AC-007-10 | FR-010 | Angular: F-NUEVA válida | Resumen exacto y dos acciones; cero altas antes de aceptar |
| AC-007-11 | FR-011,012 | Angular/API: editar código/nombre y activar resumen anterior | Confirmación anterior inválida; nuevo resumen; cero altas con la anterior |
| AC-007-12 | FR-013 | Angular/API: rechazar propuesta pendiente | Cero filas nuevas y relaciones; sin éxito |
| AC-007-13 | FR-014,019 | Angular→API→SP→DEV: aceptar F-NUEVA | Una fila con datos confirmados; cero asignaciones |
| AC-007-14 | FR-014 | API/Angular: revocar acceso al CHAT o vencer sesión tras resumen | Denegación al aceptar; cero filas nuevas |
| AC-007-15 | FR-016,017 | Integración: doble clic/solicitudes simultáneas de la misma aceptación | Una operación/fila y resultado coherente; controles en curso deshabilitados |
| AC-007-16 | FR-016,018 | Integración F-ERROR: commit, pérdida de respuesta y reintento | Recupera el mismo resultado; no segunda fila ni falso duplicado de la misma operación |
| AC-007-17 | FR-009,015 | API/SP concurrente: mismo código/nombres distintos; luego códigos distintos/mismo nombre | Máximo una fila por código y por nombre; la otra informa el campo en colisión y conserva el otro válido |
| AC-007-18 | FR-015,018,026 | Integración F-ERROR: fallo antes de commit/rollback | Sin alta parcial, éxito ni detalles sensibles |
| AC-007-19 | FR-011,025 | Angular/API: histórico, otra persona/conversación, recarga y cancelación | Confirmaciones antiguas o ajenas no escriben |
| AC-007-20 | FR-019,020 | Servidor: payload con asignaciones o instrucción del modelo sin aceptación | Cero accesos y cero escritura decidida por IA |
| AC-007-21 | FR-005,025 | Angular F-006: consultas y selección/inserción de las seis entidades | Lista/contexto correctos; inserta sin enviar, conserva borrador/cursor; sin cruce con «+» |
| AC-007-22 | FR-005,025 | Angular F-006: historial, badges, etiquetas USER/ROLE y limpieza de selecciones | Comportamientos vigentes afectados de SPEC006 conservados; sin reejecutar altas |
| AC-007-23 | FR-017 | Integración: Aceptar y Rechazar tardío | Resultado único real; no afirma cancelación sin guardar tras commit |
| AC-007-24 | FR-021 | Configuración/contrato: destino, dueño o permiso no acreditado | Escritura bloqueada; no fallback a REFA u otro principal |

La regresión usa el baseline exacto vigente entregado por Developer. PARTIAL/BLOCKED históricos de SPEC006 conservan su estado y fuente. Este documento no reabre toda su suite ni la declara aprobada; los casos afectados por 007 requieren comprobación independiente para su cierre.

## Criterios de éxito

- **SC-001:** El 100 % de las activaciones del disparador conserva el control del borrador, sin envío ni guardado automático.
- **SC-002:** Dato faltante, código duplicado y nombre duplicado conservan el dato válido y producen cero compañías nuevas.
- **SC-003:** Cada aceptación válida produce exactamente una compañía con datos visibles confirmados y cero asignaciones.
- **SC-004:** Intentos sin permiso, rechazados o con resumen inválido producen cero altas.
- **SC-005:** Doble activación, reintento y concurrencia nunca producen dos compañías con el mismo código o el mismo nombre.
- **SC-006:** Ningún error o resultado incierto se presenta como alta exitosa.
- **SC-007:** Cinco recuadros, «+» y dos confirmaciones coinciden con referencias vigentes en escritorio/móvil y estados aplicables; cotejo incompleto no es aceptación.
- **SC-008:** Consultas y selección/inserción cubiertas por la regresión afectada conservan el comportamiento vigente.

## Supuestos, dependencias y decisiones pendientes

Se mantiene la autenticación existente. Según Q-001, el acceso autorizado vigente al CHAT permite iniciar y confirmar el alta; no se exige un permiso adicional. Captura y resumen son propuestas; solo la confirmación validada origina persistencia. Conservar el borrador ajeno mediante aviso y vaciado voluntario es la regla propuesta para evitar pérdida sin añadir otro botón. Historial/retención no se rediseñan.

| Decisión / dependencia | Estado y pregunta concreta | Condición de salida |
|---|---|---|
| D-001 — Responsable y escritura | **RESUELTA funcionalmente por Q-002:** responsable **PO**, sin nuevos roles. El Plan define el mecanismo propuesto para GeneralCompanies dentro de la API compartida y SP; no se reutiliza REFA | La aprobación PO-007-DEV-011 cubre contrato, objetos y destino DEV; la capacidad técnica actual no sustituye gates ni preflight |
| D-002 — Permiso | **RESUELTA por Q-001.** Todas las personas con acceso autorizado vigente al CHAT pueden iniciar y confirmar; el servidor revalida ese acceso en ambos momentos | Reutilizar la política y revalidación del chat, sin agregar permisos de alta ni asignar roles/grants |
| D-003 — Datos y estado | **RESUELTA por Q-003.** Obligatorios, límites reales 50/100 UTF-16, recorte de espacios extremos, escritura conservada, activa, Code y Name únicos independientemente bajo CI_AS, incluyendo inactivos | Metadata DEV comprobada por Developer. Plan debe definir protección nueva de Name e impacto/migración segura; datos existentes no se corrigen automáticamente |
| D-004 — Microcopia | **RESUELTA por Q-004.** Chat «Consultas y alta de compañías · Sin cambios automáticos» y Compañías «Alta desde el chat» | Cambio visual específico y ejecución aprobados por el PO; preservar estilos y cumplir preparación visual |
| D-005 — Abreviatura «roles de HINEBA» | **RESUELTA por decisión del PO del 2026-12-08:** interpretar HINEBA como el código exacto de la aplicación. Si coincide exactamente con una pantalla, pedir aclaración antes de consultar; no elegir una de las dos por heurística | Reutilizar catálogos e intención `APPLICATION_ROLE` existentes para código de aplicación exacto; conservar consultas explícitas y aclarar colisión exacta |
| PREP-VIS-007 | Originales de confirmación y Usuarios localizados; faltan render/computed base, ajuste del «+» y recurso exacto de foco de la acción integrada | Developer prepara fuentes/evidencia antes del bloque visual; Tester coteja. Sin recrear botones ni alterar composer |
| PREP-DAT-007 | Sin contrato/SP de alta acreditado, candidata, fixture, reset o fallos controlados disponibles | El paquete aprobado resuelve alcance y mecanismo; completar preflight SQL autenticado y permisos mínimos según workflow antes del trabajo dependiente |

Clarify queda completado con cuatro respuestas del PO. La aprobación global de ejecución se registró en PO-007-DEV-011 y sus gates técnicos permanecen vigentes por bloque. B002/B004 y la escritura del SP dependen de sus preflight; B003 mantiene su evidencia visual; T040 es una tarea independiente de acceso de prueba Dev-only autorizada por PO-007-DEV-018 y no usa el SP de alta. READY_FOR_DEV de T040 requiere Analyze de esta aclaración y acuse del Coordinator. La lectura de metadata y agregados de duplicados no es prueba funcional del alta.




