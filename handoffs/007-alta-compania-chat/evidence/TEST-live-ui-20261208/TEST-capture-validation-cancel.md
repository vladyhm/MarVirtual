# TEST-007-LIVE-001 — captura, validación y cancelación reales

**Jornada:** 2026-12-08T00:20–00:42-06:00, America/Mexico_City. **Productor:** Tester en el runtime raíz del chat Tribu07; Coordinator registra el resultado. Navegador integrado2, pestaña1, Angular4200 → proxy API15009 → Mantarraya DEV → SQL DEV. No navegador alterno. La sesión QA existente se identificó mediante conversación canaria y AssertConversation propio, sin registrar nuevo login autónomo ni usar la cuenta personal del PO.

**Candidata:** tar751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294 según manifiesto/despliegue Development; SQLF9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA. Tester no observó tag/digest remoto mediante Estado. Frontend de producto r6; no respuestas del harness4220 en estos pasos. RunId3963e288-3a36-4d54-af3a-fc176879ec39 y datos exclusivamente sintéticos del manifiesto propio.

**Preflight y control:** preflight-own-conversation.json PASS acredita identidad A-CHAT, CHAT vigente, destino/principal/SET7 y propiedad de conversación. Load guardado en load.json, siete semillas propias, baseline de negocio5 compañías/10 vínculos. `Invoke-Spec007DevFixture.ps1` SHA9FD6ECC22E663F865468F4F6B3CD990F09BAE2188B34B95D6F051BB81C104EC9. Lecturas y comparación de invariantes propias posteriores: verify-after-cancel.json y verify-current-revision4.json PASS/ExpectedNewCompanyCount0. No se presenta un código HTTP no observado en IAB como evidencia de esta ejecución.

## Observaciones propias en Angular

Primera operación df5af41b-87c7-48d8-b536-bf037ec69162, vista1f05787d-c774-4b2a-ade1-520fd34835ac. Activar «+» preparó el comando; Enviar inició CAPTURING1. No se pidió ID. Código candidato termina `_NEW`, nombre candidato termina `New company`; valores completos reproducibles en RawDataSource del verificador.

| Entrada / paso | Resultado observado |
|---|---|
| Código válido sin nombre | CAPTURING2, código conservado y «El nombre es obligatorio.» |
| Código en blanco y nombre válido | CAPTURING3, nombre conservado y código obligatorio |
| Código51 unidades UTF-16 | Rechazo sin truncar, nombre conservado; límite50 comunicado |
| Nombre101 unidades UTF-16 | Rechazo sin truncar, código conservado; límite100 comunicado |
| Código repetido activo e inactivo | CODEEXISTS, código pendiente y nombre válido conservado; no reactivación ni alta |
| Nombre repetido activo e inactivo | NAMEEXISTS, nombre pendiente y código válido conservado |
| Código en minúsculas y nombre en mayúsculas respecto a semillas | Duplicados detectados, conforme CI_AS |
| Espacios U+0020 exteriores en duplicados | Duplicados detectados tras recorte de ambos campos |
| Código `_CÁ` frente a semilla `_CA` | READY12, acento distinguido y escritura conservada |
| Nombre con `DUP_NÁME_ACTIVE` frente a semilla ASCII | READY13, acento distinguido y escritura conservada |
| Valores únicos49/99 unidades UTF-16 | READY14, ambos valores exactos sin truncar |
| Valores únicos50/100 con 🚀 al final | READY15, longitud UTF-16 exacta50/100 y par suplente intacto |
| Valores con tabuladores exteriores, escapados como valores JSON de etiquetas españolas | READY16, código43/nombre54 y charCode9 en ambos extremos: tabuladores conservados |
| Valores con espacios U+0020 exteriores | READY17 con código41/nombre52 exactos del candidato, sin espacios exteriores y misma escritura |
| Resumen válido | Código y nombre exactos, «Aceptar alta» y «Rechazar alta» habilitados; cero compañías candidatas antes de aceptar |
| Rechazar alta desde READY17 | Resumen retirado; mensaje «Alta de compañía cancelada. No se guardó ninguna compañía.»; no mensaje de alta exitosa |

**Matices del ejecutor, sin defecto de producto inventado:** cambiar de duplicado activo a inactivo produjo el mismo valor validado/error y conservó revisión; se descartó el supuesto de incrementar revisión en toda solicitud. Un objeto JSON completo enviado como pregunta se trató como consulta ordinaria y no alteró READY15; la gramática de captura es `Código: <valor JSON escapado> | Nombre: <valor JSON escapado>`. Se repitió el formato correcto para los tabuladores. La primera espera de cancelación buscó un texto distinto del real; se inspeccionó el mensaje real citado arriba. No se clasifican esos errores de expectativa como fallos del flujo.

**Dictamen focal:** AC07, AC08, AC09, AC10 y AC12 PASS en E-DEV. La combinación de observación Angular y Verify0 acredita rechazo/cancelación sin fila candidata, semillas de control intactas y sin vínculos nuevos. Las capturas/lecturas se observaron inline en CUA; no se inventan archivos PNG ni trazas de red. No acredita todavía aceptar, reintentar, Google ni los24 casos.

## Segunda operación — preparación de revisión antigua

Operación e3ae7c27-1c74-447b-b6f0-7244308febfc, misma vista, nueva captura sin recargar. READY2 con candidato original; editar el borrador de nombre deshabilitó Aceptar y requirió resumen nuevo. Enviar nombre modificado produjo READY3; restaurar el original produjo READY4. Lectura DOM final a00:42 confirmó READY4, código/nombre originales y Aceptar habilitado. Verify0 PASS posterior en verify-current-revision4.json. El rechazo servidor de revisión2 se entrega a ejecución independiente de Tester API; aún no se declara AC11 completo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisión antigua y payload ajeno al alcance | Tester API | Ventana exclusiva cedida, READY4 y candidata0 | Probar revisión2 y extras prohibidos con guardas, luego devolver exclusividad |
| Aceptación real y búsqueda por código | Tester en este IAB | Espera acuse de la ventana API | Aceptar resumen vigente, comprobar una fila/sin accesos y localizarla por código |
| Conciliar evidencia y salida | Coordinator | Cinco AC integrados adicionales acreditados | Actualizar cobertura/HMS sin convertir resultados parciales en pase global |
