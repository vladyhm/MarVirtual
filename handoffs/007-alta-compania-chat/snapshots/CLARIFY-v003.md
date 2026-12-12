# Clarify — SPEC 007

**Fecha/hora de inicio:** 2026-12-07T15:37:16-06:00 · America/Mexico_City.  
**Nivel:** L3. **Estado:** en curso; SPEC permanece DRAFT.  
**Autoridad de respuestas:** PO en este chat. **Fuente normativa:** respuestas integradas en `spec.md`, sección Aclaraciones. Este registro no aprueba implementación.

## Aclaraciones aceptadas en esta sesión

| ID | Pregunta | Respuesta del PO | Efecto verificable |
|---|---|---|---|
| Q-001 | ¿Quién podrá iniciar y confirmar el alta de compañías desde Faro? | Todos los que tengan acceso al CHAT | Mismo acceso autorizado vigente al iniciar/confirmar; sin permiso adicional. A-CHAT puede iniciar alta; A-SIN-CHAT no puede. Revocación de acceso impide confirmar |
| Q-002 | ¿Quién será el responsable funcional del catálogo de compañías generales de Faro? | No inventes nuevos ROLES solo ponle PO | Responsable funcional PO; no es un rol nuevo del producto. Mecanismo de escritura propuesto en Plan, sujeto a aprobación del paquete |
| Q-003 | ¿Confirmas las reglas propuestas de datos? | Si, solo que ni codigo ni nombre se pueden repetir | Obligatorios, 50/100 UTF-16, recorte de extremos, escritura conservada, activa; Code y Name únicos independientemente en activos/inactivos bajo CI_AS. Nombre repetido conserva código válido |

**Conteo vigente:** tres preguntas formuladas y respondidas; máximo cinco en esta sesión. Las decisiones visuales y de alcance anteriores ya confirmadas no se vuelven a preguntar.

## Cobertura y continuidad

- Alcance, diagrama, borrador, confirmación, idempotencia, cancelación y límites: definidos en la SPEC.
- Seguridad/autorización: D-002 resuelta por Q-001; preservar la autorización real de servidor.
- Responsable: D-001 resuelta funcionalmente por Q-002; mecanismo propuesto en Plan para aprobación posterior. Reglas de datos D-003 resueltas por Q-003; metadata real obtenida por Developer, sin escritura. Nueva unicidad Name requiere estudio de impacto y diseño seguro en Plan.
- Microcopia: D-004 pendiente de decisión explícita.
- Preparación visual/datos: dependencias técnicas para Plan/Tasks, sin declaraciones de PASS.

Clarify se completa antes de generar Plan definitivo. Después se prepararán
Tasks y el plan de pruebas ejecutable, conforme a la solicitud del PO; todavía
no hay autorización de desarrollo ni escritura.
