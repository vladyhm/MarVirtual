# Clarify — SPEC 007

**Fecha/hora de inicio:** 2026-12-07T15:37:16-06:00 · America/Mexico_City.  
**Nivel:** L3. **Estado:** completado, cuatro preguntas y cuatro respuestas; SPEC permanece DRAFT.  
**Autoridad de respuestas:** PO en este chat. **Fuente normativa:** respuestas integradas en `spec.md`, sección Aclaraciones. Este registro no aprueba implementación.

## Aclaraciones aceptadas en esta sesión

| ID | Pregunta | Respuesta del PO | Efecto verificable |
|---|---|---|---|
| Q-001 | ¿Quién podrá iniciar y confirmar el alta de compañías desde Faro? | Todos los que tengan acceso al CHAT | Mismo acceso autorizado vigente al iniciar/confirmar; sin permiso adicional. A-CHAT puede iniciar alta; A-SIN-CHAT no puede. Revocación de acceso impide confirmar |
| Q-002 | ¿Quién será el responsable funcional del catálogo de compañías generales de Faro? | No inventes nuevos ROLES solo ponle PO | Responsable funcional PO; no es un rol nuevo del producto. Mecanismo de escritura propuesto en Plan, sujeto a aprobación del paquete |
| Q-003 | ¿Confirmas las reglas propuestas de datos? | Si, solo que ni codigo ni nombre se pueden repetir | Obligatorios, 50/100 UTF-16, recorte de extremos, escritura conservada, activa; Code y Name únicos independientemente en activos/inactivos bajo CI_AS. Nombre repetido conserva código válido |
| Q-004 | ¿Qué texto debe mostrar Faro al incorporar el alta de compañías? | Usar los dos textos propuestos (Recomendado) | Chat: Consultas y alta de compañías · Sin cambios automáticos. Caja Compañías: Alta desde el chat. Se preservan estilos |

**Conteo final:** cuatro preguntas formuladas y respondidas de un máximo de cinco. No se repitieron decisiones visuales/de alcance ya confirmadas. No quedan preguntas funcionales críticas abiertas.

## Cobertura y continuidad

- Alcance, diagrama, borrador, confirmación, idempotencia, cancelación y límites: definidos en la SPEC.
- Seguridad/autorización: D-002 resuelta por Q-001; preservar la autorización real de servidor.
- Responsable: D-001 resuelta funcionalmente por Q-002; mecanismo propuesto en Plan para aprobación posterior. Reglas de datos D-003 resueltas por Q-003; metadata real obtenida por Developer, sin escritura. Nueva unicidad Name requiere estudio de impacto y diseño seguro en Plan.
- Microcopia: D-004 resuelta por Q-004, sin otros cambios visuales.
- Preparación visual/datos: dependencias técnicas para Plan/Tasks, sin declaraciones de PASS.

## Cobertura final y siguiente fase

| Categoría | Dictamen documental |
|---|---|
| Alcance y comportamiento | Claro; alta exclusiva de Compañías, cinco iconos, Dispositivos conservado |
| Dominio/datos | Resuelto Q-002/003; metadata y agregados reales disponibles |
| Interacción/UX | Claro; Q-004 resuelve microcopia; ajuste/foco se preparan en Plan |
| Seguridad y privacidad | Resuelto Q-001; misma autorización real del CHAT, sin nuevos permisos |
| Integraciones | Claro; API compartida y SQL DEV; mecanismo nuevo se diseña en Plan |
| Errores/concurrencia | Claro; unicidad doble, resumen versionado e idempotencia |
| Calidad no funcional/operación | Diseño en Plan; candidato, reset y métricas de preparación no existen aún |
| Terminología y restricciones | Claro; PO responsable funcional, sin roles nuevos, sin REFA |
| Terminación/testabilidad | Criterios claros; matriz ejecutable se genera tras Tasks |

Se continúa con Plan y Tasks. No hay hooks before/after_clarify registrados.
La revalidación de marcadores del checklist pasa de 13/18 a 16/18: CHK006,
CHK008 y CHK015 pasan; CHK014/016 conservan preparación pendiente. No hay
regresiones de marcadores. Ningún conteo equivale a pruebas de producto.

## Decisión PO complementaria — 2026-12-08

El PO decidió interpretar la abreviatura «busca los roles de HINEBA» como una
consulta de roles de la aplicación cuyo código exacto es HINEBA. Si el catálogo
también contiene una pantalla cuyo código o título coincide exactamente con
HINEBA, Faro debe pedir aclaración y no consultar hasta que la persona elija
aplicación o pantalla. Esta decisión resuelve la ambigüedad funcional detectada
en la regresión; no agrega rol/permisos ni modifica SPEC006. Se registra como
D-005 en `spec.md`; T036 contiene implementación y retest focal.
