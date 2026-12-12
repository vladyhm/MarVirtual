# Quickstart de validación — SPEC 010

**Estado:** guía futura tras aprobación y READY_FOR_DEV; no se ejecutó.

## Preparación

1. Aprobar SPEC/Plan/Tasks y cerrar contrato selector/escritura, permiso y alcance.
2. Development prepara candidato API exacto y build Web DEV; completa build/tests, preflight SQL autenticado según handoffs/WORKFLOW.md, smoke aplicable, fixture sintético propio y cleanup verificable.
3. Tester confirma candidato, URL, cuenta QA con permiso apropiado, reset y referencia desde su contexto.
4. UI local http://localhost:4200/administracion-accesos; API vía proxy /api y túnel DEV documentado en handoffs/QA_LOGIN_DEV.md; SQL solo por túnel autorizado tras preflight. Nunca incluir secretos en evidencia.

## Caso prioritario AC-010-01

1. Registrar baseline sintético propio para Aplicación elegida y filas/conteos de security.Screens y security.RoleScreens.
2. Abrir Faro con sesión QA autorizada. Iniciar por «Da de alta una pantalla» o «+» y elegir Aplicación fixture propia.
3. Capturar Code y Route en turnos separados; agregar u omitir Title/SortOrder; revisar y Guardar una vez.
4. Verificar estado API confirmado y una sola fila con ApplicationId/valores esperados. Verificar cero nuevas asignaciones RoleScreens.
5. Development y Tester entregan evidencia independiente. Limpiar solo fixture propio por vía establecida y verificar cleanup.

## Bordes, después del E2E

Ejecutar AC-010-04..09 en fixtures separados: ambigüedad/alcance, cancelar, duplicado por Aplicación, Code repetible en otra Aplicación, dato inválido, doble submit y recuperación de respuesta perdida. No borrar conversaciones preexistentes.
