# Envío DEV de la candidata «busca» — SPEC 007

**Fecha/zona:** 2026-12-08, America/Mexico_City  
**Estado:** Enviar PASS por runbook; Tester retest pendiente.

## Artefacto y verificación

Se ejecutó una sola vez `Mantarraya-Dev.ps1 -Accion Enviar` con la candidata preparada en [DEV-busca-alias-candidate-20261208.md](DEV-busca-alias-candidate-20261208.md). SHA del paquete antes y después de `Enviar`: `0693DBFBB7AA22B292397E17AB831F2D6A1C72B78FD6DFDF8F5742881A1D4DEF`, idéntico al GO SDD-007-072.

- Tag: `mantarraya-dev:rel-0693dbfbb7aa22b292397e17ab831f2d6a1c72b78fd6dfdf8f5742881a1d4def`.
- Digest `sha256:47a897ce53c310087e28496dcddc289fb5e69fabad0db27c71cee39e90a500dd`: procede de la línea Docker `exporting manifest list`; se registra como digest del manifest list de build, no como inspección del runtime activo.
- Runbook recreó/inició `mantarraya-dev`; durante el arranque se observó `curl: (52) Empty reply from server`, seguido del resultado `Despliegue DEV validado por Swagger`.
- La consulta posterior `Mantarraya-Dev.ps1 -Accion Estado` informó `Mantarraya DEV: Swagger responde en la Mac`.
- No se ejecutó SQL, no se cambió autenticación, autorización, cuentas ni configuración, y no se consultó directamente el runtime image digest.

La envoltura local de ejecución produjo una excepción posterior a la lectura de `Estado`, porque comprobó `$LASTEXITCODE` nulo aunque el runbook ya había terminado satisfactoriamente y reportado Swagger disponible. Este error pertenece a la comprobación de salida de la envoltura; no revierte ni contradice los dos resultados exitosos emitidos por el runbook. No se reintentó `Estado`.

No se ejecutó Browser, Angular ni prueba funcional por Developer. La candidata requiere retest independiente de Tester.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retestar los pares del alias «busca» en Angular/API/DEV | Tester | API DEV respondió Swagger; nueva candidata reportada por Enviar; QA independiente no iniciado | Ejecutar «busca/lista» para compañías, pantallas y roles sintéticos en el @Browser del chat; adjuntar evidencia por caso |
| Mantener autenticación y persistencia sin cambios | Developer | El cambio desplegado afecta solo dos literales del enrutamiento de consultas | No cambiar SQL, auth o writer durante el retest; corregir solo si Tester aporta un fallo reproducible |

Este envío no convierte las pruebas sintéticas del Developer en QA Tester ni declara SPEC 007 cerrada.
