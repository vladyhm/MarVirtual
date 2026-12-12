# Analyze — SPEC 005 Explorador de accesos

> **Adenda de preflight 2026-12-02:** corrige la conclusión de puerta que sigue
> a continuación. La autorización para Development ya otorgada se conserva;
> `READY_FOR_QA`/`IN_QA` quedan bloqueados hasta el preflight independiente.
> T028 permanece `PARTIAL`.

**Fecha/zona:** 2026-12-01 · America/Mexico_City · **Nivel:** L3  
**Estado:** `READY_FOR_DEV` alcanzado el 2026-12-01; el SPEC pasó a
`IN_DEVELOPMENT` por autorización expresa del PO. La sección visual T027 conserva
su autorización y T028 permanece `PARTIAL`.

## Resultado

El modelo conceptual aprobado comprende seis relaciones, incluida
Usuarios ↔ Dispositivos en ambos sentidos, más el vínculo directo Aplicaciones
↔ Usuarios. La representación física y PK/FK existentes de DEV ya fueron
revisadas en la evidencia previa del paquete. `security.Users` no se relaciona
con `security.GeneralCompanies`: `Users.CompanyId` refiere a `REFA.Companies`.
El PO confirmó que un operador con permiso vigente de chat Faro puede consultar
cualquier compañía; la compañía seleccionada es sólo un filtro.

Q-005 quedó validada en DEV mediante metadata y definición de SP, sin leer filas
de dispositivos: `IsActive` (`bit`), `AppVersion` (`nvarchar(20)`) y
`LastSeen` (`datetime2`). `security.DeviceRegistration_Upsert` escribe
`LastSeen = SYSDATETIME()` en inserción y actualización; representa la última
alta/actualización del registro de notificaciones en hora local SQL. La pantalla
puede mostrar esos tres datos sólo para registros activos. Se excluyen
`PushToken` e `InstallationId`; un registro no es una sesión activa. T003/Q-005
ya no bloquean T006.

## Consistencia

- **Autorización:** Mantarraya autentica al operador y la API revalida el
  permiso vigente de chat Faro en toda solicitud, incluidos seguimientos y
  llamadas directas. Una revocación se aplica antes de invocar el SP de datos.
  El permiso permite consultar cualquier compañía; el filtro no cambia la
  identidad ni el alcance autorizado. El SP aplica reglas de negocio de la
  consulta, no decide si el operador puede ejecutarla.
- **Seis relaciones:** T006 cubre Compañías ↔ Aplicaciones, Aplicaciones ↔
  Pantallas, Pantallas ↔ Roles, Roles ↔ Usuarios, Aplicaciones ↔ Usuarios y
  Usuarios ↔ Dispositivos, ambas direcciones cuando aplica. El alcance de
  dispositivos no se separa.
- **Datos activos:** las relaciones/cuentas inactivas se excluyen usando
  columnas de estado reales. Para entidades sin columna de estado no se inventa
  una; la regla se documenta por relación en contrato/SP.
- **Acceso efectivo:** Usuario → Aplicaciones → Pantallas visibles debe usar el
  mismo cálculo único que el acceso efectivo aprobado en SPEC 004, sin duplicar
  pantallas. La API autoriza al operador; el SP centraliza el cálculo de
  negocio. SPEC 004 queda cerrada y su paquete histórico no se modifica.
- **Contexto:** el contexto por operador/conversación debe expirar/limpiarse,
  aislarse, reemplazarse por la última selección válida y permitir seguimientos
  deterministas sin otra llamada a Foundry. Snapshot activo comparado antes de
  código: el contrato actual no tiene persistencia estructurada; se añade tabla
  y SP bajo `MARVIRTUAL`, con expiración basada en `exp` y limpieza al logout.
- **Pruebas:** la matriz incorpora consulta de dos compañías y revocación
  durante conversación, expiración/logout, reemplazo Vladimir→Ana, error sin
  respuesta anterior y seguimiento «Roles» sin llamada adicional a Foundry.
  Incluye setup/reset, resultado, evidencia, capa y responsables. La matriz es
  un diseño, no resultados ejecutados.
- **Diseño:** el chat mantiene composición aprobada y sin cambio visual; la
  página web debe autoajustarse también a viewport estrecho. La nueva sección
  Figma `18:336` es la única excepción visual aprobada. Development dejó T028
  `PARTIAL`: la ruta y los valores de inspección visual están documentados,
  pero faltan capturas recortadas persistidas y la comprobación independiente
  de Tester. No se reemplaza la captura base.

## Puertas v3.0

| Puerta | Evaluación |
|---|---|
| Grafo proveedor→consumidor | PASS documental: preflight → SP/contrato → interpretación/contexto → Angular → candidato DEV/QA; sin ciclos. |
| Decisiones Q-001..Q-005 | Decisiones del PO registradas. Q-005 validada en DEV con metadata/definición del SP; no se leyeron filas personales ni tokens. |
| Testabilidad antes de `READY_FOR_DEV` | Matriz diseñada con capas, entorno, versión, cuentas/roles, fixtures y reset, resultado, evidencia y responsables. Las dependencias de candidato, acceso y datos deben prepararse antes de QA. |
| Preflight de contexto/candidato | PASS preflight: snapshot activo guardado; cuatro archivos RAG coinciden, cuatro diferencias ajenas al chat preservadas; `Utilerias` 6/6 y `Hineba.AlphaInventory` 2/2; Git `NO_DISPONIBLE`. Build, pruebas y candidata SPEC 005 siguen pendientes de Development. |
| Verificación visual T028 | `PARTIAL`, no PASS. Referencia inspeccionada en web; faltan capturas persistidas con viewport y Tester independiente. Reporte: [`DEV_REPORT.md`](../../handoffs/005-explorador-accesos/DEV_REPORT.md). |

## Conclusión

Los artefactos mantienen el alcance acordado. Q-001..Q-005 están resueltas;
T002–T005 completadas y la aprobación del PO documentada, por lo que el bloque
funcional puede iniciar Development. No se ha ejecutado build, SQL, pruebas ni
despliegue. T028 sigue `PARTIAL`: faltan capturas persistidas y el cotejo
independiente de Tester, según [`DEV_REPORT.md`](../../handoffs/005-explorador-accesos/DEV_REPORT.md).

## Validación de promoción con preflight

| Prerrequisito | Estado | Evidencia/propietario |
|---|---|---|
| Candidato exacto accesible al Tester | `BLOCKED` | Falta acuse Tester con URL/proxy y versión/imagen activa. Development entrega el candidato; Tester confirma acceso desde su entorno. |
| Cuenta de prueba y rol accesibles | `BLOCKED` | No hay entrega/acceso confirmados mediante canal autorizado. Development prepara cuenta; Product Owner identifica/autoriza el canal si aún no está establecido; Tester prueba login. No registrar secretos. |
| Datos sintéticos reiniciables | `BLOCKED` | Harness SQL transaccional previo no dejó datos y no prueba que Tester pueda reiniciar fixtures. Development entrega seed/reset repetible; Tester ejecuta y evidencia. |
| Referencia/capturas de comparación | `PARTIAL` | Figma `18:336` está identificado; Development inspeccionó ruta/estilos, pero faltan capturas persistidas de escritorio/viewport estrecho. No existe frame móvil aprobado; se compara autoajuste web en viewports acordados, sin inventar referencia pixel-perfect. |
| Acuse independiente antes de IN_QA | `BLOCKED` | Debe registrarse en `handoffs/005-explorador-accesos/CURRENT_TASK.md`. Responsable: Tester. |

Las cuentas de prueba y sus roles las prepara Development y las entrega por el
canal seguro que autorice el Product Owner; hoy no hay acuse de canal/acceso
disponible. Los datos sintéticos reiniciables también son responsabilidad de
Development (T021/T022); Tester los reinicia desde su entorno. Development debe
persistir las capturas de escritorio/viewport estrecho antes de programar el
retest visual; Tester lo repite después del acuse del candidato/cuenta/reset.

**Ejemplo de rechazo:** si Tester no puede acceder a la cuenta administradora
desde su propio entorno, o el fixture no se puede reiniciar de forma repetible,
se rechaza la promoción como `BLOCKED`. Development entrega acceso por canal
autorizado y/o corrige el reset; Tester repite el preflight y registra acuse con
el candidato exacto. La URL por sí sola no supera la puerta. No se elimina el
caso obligatorio ni se utiliza sesión del PO.

**Dictamen vigente:** `READY_FOR_QA = NO`. No promover a `IN_QA` hasta resolver
los prerrequisitos anteriores y recibir acuse Tester. Los resultados
funcionales y el preflight permanecen separados. T028 sigue `PARTIAL`, sin
cambiar diseño ni alcance.

## Adenda — preflight de navegador aislado para descripción de roles

La inspección del ejecutor actual confirma que su cobertura Angular usa
TestBed/jsdom y no abre un navegador limpio. Por tanto, aunque los resultados
de Development para resolver/SP y los tres casos Angular previos se conservan,
T005-32/T005-33 no tienen todavía un ambiente de navegador ejecutable.
Development tiene T038 para preparar un harness/build de prueba local con
respuestas sintéticas, perfil temporal limpio, reset reproducible, URL y SHA;
no debe tocar login, API DEV, Google ni la configuración de producción. Tester
recibe T039 sólo tras el smoke/preflight del candidato y registra su propia
ejecución en `handoffs/005-explorador-accesos/TEST_REPORT.md`.

**Rechazo de promoción:** con el runner existente solamente, `READY_FOR_QA`
para T005-32/T005-33 queda `BLOCKED`; una ejecución TestBed/jsdom, Swagger o
el uso de la pestaña personal no satisface el criterio de navegador limpio.
La ejecución real con Google permanece separada y sin resultado inferido.

## Adenda de presentación — FR-021 / SC-013

Trazabilidad: FR-021 define el estándar, el contrato del Explorador separa
proyección de API y renderizado en Angular, T031–T034 ordenan preparación,
desarrollo y QA, y T005-27 a T005-31 cubren doce direcciones, consultas
directas y seguimientos, casos límite, persistencia y fidelidad visual.
La promoción de B-005-007 queda pendiente de aprobación del paquete
actualizado y de preflight verificable. Si faltan cuenta accesible, fixture
reiniciable, versión o referencia, prevalece el bloqueo vigente. No se
cambia T028 ni se asigna PASS a casos sin ejecutar.

## Adenda de suite autónoma — SC-014

La puerta READY_FOR_QA requiere repetición por Tester desde su entorno.
El reporte por caso de Development y los hashes permiten cotejar el mismo
candidato y no sustituyen el acuse. El acceso del PO y Google real no bloquean
la ejecución diaria. Los criterios que carecen de cobertura suficiente regresan
a T037, manteniendo los resultados existentes y la verificación parcial.

## Adenda de alcance — contacto de usuario explícitamente solicitado

El PO pidió el 2026-12-02 obtener Email o Phone de un usuario concreto. El
modelo físico ya contiene `security.Users.Email` y `Phone` (nullable), por lo
que no hace falta cambiar tabla. B-005-010 añade un lookup sólo lectura por el
SP de `MARVIRTUAL`, bajo la autorización vigente del operador. No se exponen
campos en búsquedas/listados generales; se retorna únicamente el campo pedido,
después de resolver homónimos. Se excluyen usuarios inactivos, bloqueados y
eliminados. Foundry no recibe filas/contacto; la detección es determinista.

T005-34 cubre los dos campos, homónimos, Phone nulo y exclusión de inactivos
con fixtures sintéticos reiniciables. El SP debe llevar script 008 y rollback,
aplicados sólo en `MarVirtualDb_Dev` antes del despliegue del candidato.
Esta adenda conserva el diseño, las seis relaciones originales, la política de
permisos y los estados reales del SPEC; pruebas/QA no se marcan PASS por esta
definición.

## Adenda de retest por tarea y túnel DEV — 2026-12-02

El túnel DEV fue confirmado contra `192.168.3.188`; los puertos locales
11433/15009 escuchan y Swagger de `RAG-MarVirtual` responde. La conectividad no
demuestra autenticación SQL ni ejecución del chat con identidad QA. Evidencia
por caso: `handoffs/005-explorador-accesos/evidence/retest-20261202-t038-t028-t043-t034.md`.

La suite independiente disponible dejó SPEC005 43 PASS, regresión SPEC004
7 PASS y Angular TestBed 3 PASS, pero Angular integrado con API DEV sigue
incompleto. T005-32/33 pasó en el harness sintético; T038 es `PARTIAL` porque
falta perfil administrado y capturas persistidas. T028 es `PARTIAL`: layout y
colores se cotejaron, pero las fuentes aprobadas no cargaron y faltan capturas.
T034 es `PARTIAL`; T043 y preflight SQL `marvirtual_dev` `BLOCKED` por falta de
fixture/cuenta QA reiniciable y acceso al secreto autorizado, respectivamente.
No se usaron `sa`, login integrado, datos personales ni la sesión del PO.

**Rechazo de promoción:** mientras T038/T028/T034 estén incompletos y T043/SQL
`BLOCKED`, `READY_FOR_QA` no puede promoverse. Swagger, suites sintéticas y
sesión simulada no satisfacen el preflight ni la integración. Development
resuelve perfil/capturas, fuentes, fixture y candidato; el custodio habilita
SQL Auth; Tester repite los casos disponibles y registra su propio dictamen.
Se conserva `IN_DEVELOPMENT`; no se aprueba ni se cierra el SPEC.
