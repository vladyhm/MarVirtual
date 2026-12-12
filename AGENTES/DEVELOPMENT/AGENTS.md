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

Usa la [ruta estándar Web en DEV](../../handoffs/WORKFLOW.md#ruta-estándar-de-desarrollo-y-qa-web-en-dev):
Angular local, API por el proxy y túnel existente, y SQL por el mismo túnel
solo cuando el caso lo requiera. No conviertas Docker ni un recibo de imagen
en requisitos de ejecución del smoke o traspaso a QA. Conserva las condiciones
propias de un despliegue o migración expresamente autorizados.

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

El login rutinario autorizado es abrir `http://localhost:4200/login`, leer en memoria usuario y contraseña de la cuenta QA en SECRET, rellenar los campos y pulsar **Iniciar sesión**. Usar navegador/contexto QA propio; se permite la entrada directa con la automatización soportada. Procedimiento común para esta y futuras tribus: [QA_LOGIN_DEV.md](../../handoffs/QA_LOGIN_DEV.md).

No supeditar este login a SSH, otro host, IAB, portapapeles, prueba de marcador, SHA de T041/4218, datos/reset de negocio ni apertura de QA integral. El login forma parte de la preparación verificable. Registrar el error real de página, lector o autenticación si ocurre; continuar lo independiente. Los requisitos de candidata, datos y referencias se aplican al caso funcional que corresponda.

Usar el lector acotado existente por alias A-CHAT/A-SIN-CHAT/A-MFRIOS, sin exponer valores en argumentos, logs, chat o evidencia. La propiedad de la relación A-MFRIOS o del fixture PO-021 restringe su modificación/reset, no el acceso normal. Mantener separados smoke DEV y resultado propio de Tester; no cambiar roles ni policy para lograr un PASS.
