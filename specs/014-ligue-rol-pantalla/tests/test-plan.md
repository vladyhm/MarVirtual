# Plan de pruebas — SPEC 014 Liga guiada de Rol y Pantalla

**Estado:** propuesto; L3. Ejecutar solo después de aprobación del paquete y gates por bloque.  
**Orden:** primero alta positiva completa desde Faro por Development; después bordes y QA L3 independiente. No declarar PASS con solo build, Swagger o llamadas aisladas.

| Caso / criterios | Capa, entorno y actor | Datos y preparación/reset | Resultado exigido | Evidencia, preparador y ejecutor |
|---|---|---|---|---|
| TP-014-01 Vínculo nuevo · AC-014-01, AC-014-02, AC-014-03, AC-014-04, AC-014-05, AC-014-07, AC-014-11 | E2E Angular→API→SQL; DEV local+túnel; Development A-CHAT y Tester A-CHAT independiente | Rol y Pantalla sintéticos propios, de la misma Aplicación activa; baseline sin pareja; cleanup exacto del vínculo propio | Una relación exacta; éxito visible tras confirmación; extremos intactos; postcheck/cleanup sin residuos | Transcript, HTTP, postcheck SQL y capturas saneadas. Development prepara/ejecuta primero; Tester crea su fixture. SHA/URL de candidato en reportes. |
| TP-014-02 Selección precargada · AC-014-02, AC-014-04 | Angular/API; DEV; A-CHAT | Ambas tarjetas superiores con IDs vigentes; sin escritura ni reset | Resumen/estado sin preguntas repetidas; cero escritura antes de Guardar | Captura y requests; Development/Tester. |
| TP-014-03 Selección parcial/vacía · AC-014-02, AC-014-03, AC-014-04 | Angular/API; DEV; A-CHAT | Sin tarjetas, solo Rol y solo Pantalla; opciones sintéticas únicas/ambiguas/no encontradas; no guardar | Solo se solicita lo faltante; ambigüedad explícita; catálogo dinámico; cero escritura | Transcript y requests; Development/Tester. |
| TP-014-04 Pantalla no activa/inexistente · AC-014-05, AC-014-10 | API/SQL/UI; DEV; A-CHAT | Screen sintética propia inactiva o ID inválido; verificar no vínculo antes/después; cleanup exacto | No listar inactiva y rechazar si pierde elegibilidad antes de Guardar; cero relación | Respuesta API y postcheck; Development/Tester. |
| TP-014-05 Aplicaciones cruzadas · AC-014-05, AC-014-10 | API/SQL; DEV; A-CHAT | Rol de App A y Pantalla de App B sintéticos propios; baseline cero | Rechazo server-side, sin relación | HTTP saneado y postcheck; Development/Tester. |
| TP-014-06 Autorización · AC-014-05, AC-014-06 | API; DEV; A-CHAT positivo y A-SIN-CHAT negativo según guía QA | IDs sintéticos válidos; baseline cero; no modificar permisos | Solo actor autorizado enumera/guarda; 401/403 correctos; sin escritura no autorizada | Receipts HTTP y postcheck; Development prepara, Tester verifica actor negativo. |
| TP-014-07 Ya vinculado/replay · AC-014-08, AC-014-09 | API/SQL/UI; DEV; A-CHAT | Pareja sintética propia ya vinculada; baseline exacto; cleanup exacto | Estado linked y una fila bajo doble clic/concurrencia/replay; status antes de retry incierto | Correlación/conteo/postcheck; Development/Tester. |
| TP-014-08 Cancelar · AC-014-02, AC-014-10 | E2E Angular/API/SQL; DEV; A-CHAT | Captura sin Guardar; pareja propia inexistente; snapshot de chat/selección; sin cleanup ajeno | Sin fila nueva; conversación, historial y selección previa restaurados | Transcript, requests y postcheck; Development/Tester. |
| TP-014-09 Fallo transaccional · AC-014-07, AC-014-10 | API/SQL; DEV; A-CHAT | Fixture propio y fault point controlado; baseline exacto y rollback/cleanup | Rollback total, cero relación parcial y extremos intactos; sin fault point seguro = `NOT_RUN` | Fault receipt y postcheck; Development y Tester independientes. |
| TP-014-10 Alertas/accesibilidad · AC-014-01, AC-014-11 | Angular navegador DEV; A-CHAT; escritorio 1440×900 y móvil 390×844 | Estados visuales sin fixture de escritura; teclado/foco y alertas | Variantes Default exactas; Success tras commit confirmado; control operable y sin cambios a otros conectores | Capturas y valores Computed de color/tipo/foco; Development y comparación Tester. |

## Reglas de datos y evidencia

Usar fixtures sintéticos propios en DEV, IDs correlacionados y baseline. Guardar solo el par autorizado; comprobar conteos/identidad antes y después. Cleanup requiere ownership exacto y postcheck sin filas; no borrar ni alterar datos existentes. Proteger identificadores operacionales cuando la evidencia pública no los necesite; nunca guardar secretos. Distinguir `PASS` por caso de preparación parcial y QA global.

## Matriz ejecutiva por bloque

| Bloque | Caso/evidencia producida | Revisor independiente | Gate |
|---|---|---|---|
| B1 | Contrato/API/SQL, metadatos y policy; Development produce inventario, Coordinator concilia | Coordinator revisa T001–T005 | Aprobación conjunta y preflight antes de escritura SQL |
| B2 | Rutas, build, pruebas contrato/SP, paquete y Swagger | Tester coteja preparación L3 y rutas contra candidato | Publicación DEV si está en paquete aprobado; ningún cambio de producción |
| B3 | Pruebas Angular, build, desktop/móvil y alertas | Tester compara independientemente | Proveedor publicado para integración |
| B4 | E2E real, postchecks, rollback y cleanup | Coordinator procesa DEV_REPORT; Tester prepara su fixture propio | `READY_FOR_QA` solo con smoke/preflight críticos sin FAIL/BLOCKED |
| B5 | TP-014-01–10 y dictamen propio por caso | Coordinator concilia Tester | Cierre normal solo si todos los casos obligatorios cumplen; excepción únicamente PO |
