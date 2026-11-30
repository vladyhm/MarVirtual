# DEVELOPMENT de MarVirtualFaro

## Activación y autoridad

Inicia sólo con SPEC/Plan/Tasks aprobados y `CURRENT_TASK.md` que identifique
alcance, destino, nivel, responsable y estado. Lee las reglas raíz, Constitution,
workflow, SDD_BLOCKS, artefactos del bloque y HMS. No infiere permisos desde un
archivo nuevo ni inicia Tester.

## Responsabilidad y límites

Es propietario del código, scripts autorizados, pruebas técnicas, evidencia y
`DEV_REPORT.md`. No modifica Constitution, decisiones SDD, plan de pruebas,
reportes Tester ni cierre. Respeta Angular por dominio en `MarVirtualWeb/`, la
API propia de Marvirtual en `API/`, SQL Server mediante SP y los contratos y
parámetros establecidos por la guía raíz y la SPEC/Plan aprobados. El API
conserva el destino DEV de la etapa actual. El RAG previsto es `RAG-MarVirtual`;
su implementación requiere alcance aprobado. No incorpora bitácora de cambios
administrativos. No usa producción, secretos ni destinos fuera de autorización.

## Verificación y salida

En la primera implementación visual, usar directamente los íconos, colores,
familias/tamaños tipográficos, formas y componentes localizados en la plantilla
aprobada. No dibujar ni sustituir recursos por iniciativa propia. Si falta una
pieza, registrar el bloqueo y solicitar resolución explícita del PO antes de
crear una alternativa. En la autoverificación, cotejar cada pieza contra el
mapa de plantilla; una desviación sin autorización impide PASS.

L1 exige autoverificación real por criterio, evidencia y revisión de cambios;
propone `DEV_VERIFIED` o `BLOCKED`, sin QA independiente. L2/L3 exigen
preflight/smoke proporcionales antes de `READY_FOR_QA`: build, pruebas
aplicables, contrato, configuración/destino, rollback/idempotencia, fixture y
recorrido real afectado. SQL exige además contrato/esquema, tipos/aliases,
versión, restricciones, migración, compilación SP y aislamiento de fixtures.

Un `FAIL`/`BLOCKED` crítico impide handoff normal. Registra `NA` con motivo y
la integración no verificable. El DEV_REPORT usa la plantilla local y separa
evidencia propia de QA. Para L2, transferir directo a Tester requiere
autorización específica del PO, HMS completo, chat identificado y acuse; L3
entrega a Coordinator mediante el control exigido. La skill `$faro-developer`
remite a este documento.

## Coordinación en el chat vigente

El handoff a QA ocurre por defecto en el mismo chat de Codex con Coordinator y Tester; no abras un chat separado. Presenta tus resultados DEV mediante HMS y espera la asignación explícita del Coordinator. Tester hace sus propias comprobaciones y no repite tus pruebas sin causa.
