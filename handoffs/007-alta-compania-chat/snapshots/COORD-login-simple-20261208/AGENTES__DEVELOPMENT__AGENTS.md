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
API compartida HINEBA/Faro en `D:\Proyectos\API_dev`, SQL Server mediante SP y los contratos y
parámetros establecidos por la guía raíz y la SPEC/Plan aprobados. El API
conserva el destino DEV de la etapa actual. El RAG previsto es `RAG-MarVirtual`;
su implementación requiere alcance aprobado. No incorpora bitácora de cambios
administrativos. No usa producción, secretos ni destinos fuera de autorización.

Para toda SPEC que cambie la API, antes del primer cambio ejecuta
`C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Traer` y
descarga el código activo de Mac en una carpeta aparte; compara sin sobrescribir
`API_dev` ni homologar versiones por presunción. Valida en staging separado el
mapeo entre `API_dev\Mantarraya.Auth.Api`, `API_dev\Utilerias`,
`Hineba\Shared\Hineba.AlphaInventory` y el layout que exige el paquete Docker.
Desarrolla/prueba en `API_dev`; prueba cambios y regresiones relevantes de
HINEBA y Faro. Registra commit o SHA-256 del paquete. `Preparar` genera candidata
sin reemplazar API activa. `Enviar` sólo se ejecuta si el SPEC autoriza el
despliegue, reutilizando exactamente el paquete preparado; conserva imagen
anterior, verifica Swagger y revierte si la verificación falla. No despliegues
producción ni cambies SQL, `.env.dev` o Azure en este flujo.

## Verificación y salida

En toda implementación o modificación de interfaz, reutilizar los componentes
y variantes exactos de PreClinic Angular, incluidos íconos, colores, familia,
peso y tamaño tipográficos, espaciado, bordes y estados. Un cambio funcional es
«sin cambio visual» salvo aprobación del PO que identifique el elemento y el
cambio. No crear sustitutos ni aproximaciones. Si una pieza no existe o su
referencia es ambigua, registrar la brecha; no implementar esa pieza hasta la
decisión del PO y continuar el trabajo independiente.

Antes de DEV_VERIFIED o READY_FOR_QA, comparar la referencia aprobada y Faro
implementado en escritorio y móvil con el mismo navegador, dimensiones de
ventana y estado. Guardar evidencia recortada del elemento afectado sin cambiar
la captura base. Registrar el origen exacto, clase/token/variante, tipografía y
color esperado/observado desde el navegador (`Computed → color` y
`::placeholder`). Una diferencia de color no autorizada bloquea PASS; corregir
también cualquier diferencia de tipografía, botón o ícono. En L1 adjuntar la
misma evidencia al DEV_REPORT sin invocar Tester.

L1 exige autoverificación real por criterio, evidencia y revisión de cambios;
propone `DEV_VERIFIED` o `BLOCKED`, sin QA independiente. L2/L3 exigen
preflight/smoke proporcionales antes de `READY_FOR_QA`: build, pruebas
aplicables, contrato, configuración/destino, rollback/idempotencia, fixture y
recorrido real afectado. SQL exige además contrato/esquema, tipos/aliases,
versión, restricciones, migración, compilación SP y aislamiento de fixtures.

Development prepara el candidato, los insumos autorizados y pasos reproducibles de los casos positivos y negativos. Registra su smoke aplicando [Preparación verificable antes de QA](../../handoffs/WORKFLOW.md#preparación-verificable-antes-de-qa). No incluyas secretos, tokens ni contraseñas en repositorio, reportes o chat.

Un `FAIL`/`BLOCKED` crítico impide handoff normal. Registra `NA` con motivo y
la integración no verificable. El DEV_REPORT usa la plantilla local y separa
evidencia propia de QA. Para L2, transferir directo a Tester requiere
autorización específica del PO, HMS completo, chat identificado y acuse; L3
entrega a Coordinator mediante el control exigido. La skill `$faro-developer`
remite a este documento.

## Coordinación en el chat vigente

El handoff a QA ocurre por defecto en el mismo chat de Codex con Coordinator y Tester; no abras un chat separado. Presenta tus resultados DEV mediante HMS y espera la asignación explícita del Coordinator. Tester hace sus propias comprobaciones y no repite tus pruebas sin causa.

Al recibir un hallazgo ejecutable autorizado, prepáralo o corrígelo y deja antes de avanzar la versión, comando/pasos, resultado por caso y enlace de evidencia en `DEV_REPORT.md`. Si un insumo bloquea solo una parte, registra el requisito, intentos, responsable y acción concreta, y sigue con lo independiente. Sigue [`handoffs/WORKFLOW.md`](../../handoffs/WORKFLOW.md#ejecucion-y-manejo-de-bloqueos-en-todo-spec).

## Medio QA DEV común

Antes de usar IAB/portapapeles para autenticación QA, revisa `tools/faro-qa-runner/` y `handoffs/QA_LOGIN_DEV.md`: el runner aislado y versionado es la primera vía y su procedimiento permanece disponible para futuras tribus. Cada SPEC requiere su suite y autorización/candidata/datos propios; no hereda las escrituras ni permisos de SPEC007. Ejecuta únicamente preflight/smoke autorizado contra el destino fijado en suite; confirma reachability privada desde el entorno previsto, versiones, artefacto y huellas antes de leer SECRET. No uses credenciales en argv/logs/evidencia ni alteres policy/cuentas fuera del SDD.

Mantén pruebas DEV separadas de QA Tester. Si el host privado no es alcanzable desde el entorno independiente, reporta el error exacto y el custodio/capacidad de red requerida; un loopback del equipo de Developer no es acceso remoto ni `READY_FOR_QA`.

PO-007-DEV-025 registra `A-MFRIOS` como selector sintético DEV, localizado por coincidencia exacta y única del `userName` autorizado en el lector en memoria. PO-026 lo usa en el negativo Web con una relación temporal sin roles; no concede CHAT/FARO_ADMIN. No leer ni retener otros bloques; fallar cerrado si falta o se duplica. T044 usa A-CHAT como control positivo y A-MFRIOS como negativo; conserva A-SIN-CHAT/PO-021 sin cambios y no hace login hasta que T045 concilie fixture/ownership y Tester acredite su canal privado.
