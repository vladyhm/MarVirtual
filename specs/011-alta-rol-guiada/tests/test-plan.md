# Plan de pruebas — SPEC 011 Alta guiada de Roles

**Estado:** aprobado por PO; nivel L3.  
**Orden prioritario:** el primer caso ejecutable es alta real de punta a punta en DEV, no build ni prueba de endpoint aislada.

| Caso | AC | Ejecución/verificación | Resultado exigido |
|---|---|---|---|
| TP-011-01 Alta completa Application→Role | AC-011-01, AC-011-02, AC-011-03, AC-011-09 | Developer primero; después Tester independiente. Seleccionar una Application existente y activa permitida; crear solo Role sintético; capturar Name y Description; REVIEW; Guardar; postcheck SQL exacto. | Un Role, Id identity recibido, FK y valores correctos; cero RoleScreens/UserRoles/ApplicationUsers nuevas. La Application no se modifica. Cleanup exacto del Role propio verificado. |
| TP-011-02 Selección estructurada | AC-011-03 | Desde Aplicación ya elegida en caja superior, abrir alta y observar operación/capture. | Id reutilizado; no vuelve a pedir selección ni hace búsqueda redundante. |
| TP-011-03 Búsqueda y ambigüedad | AC-011-03 | Selector aislado; match único, dos coincidencias y sin resultados usando fixture permitido. | Nombre+código, elección explícita cuando ambiguo; no guardar texto como ID. |
| TP-011-04 Límites Name | AC-011-04 | 0/blanco/50/51 caracteres con Unicode y captura preservada. | 0/51 rechazados en paso correcto; 50 acepta; no pierde Application/Description. |
| TP-011-05 Unicidad por Application | AC-011-04, AC-011-08 | Name duplicado mismo app; mismo Name en segunda app de alcance. Dos confirmaciones concurrentes para misma combinación si harness seguro. | Una combinación por app; mismo nombre en distinta app permite; conflicto estable, como máximo una fila. |
| TP-011-06 Description | AC-011-05 | omitida/null/200/201. | NULL al omitir, 200 acepta, 201 rechazo conservando datos. |
| TP-011-07 Cancelar | AC-011-06 | Cancelar en cada paso y REVIEW; comprobar estado/historial y cero Role nuevo. | Chat restaurado; no borra historial previo ni deja Role. |
| TP-011-08 Doble envío y respuesta perdida | AC-011-07 | Simular respuesta perdida por harness/proxy controlado, consultar status/view de la misma operación; segundo intento solo con resultado y señal nuevos. | Exactamente cero o un Role según estado; nunca duplicado; no POST ciego. |
| TP-011-09 Permisos y alcance | AC-011-08 | Positivo A-CHAT; negativas existentes sin grants. Cubrir Aplicación inexistente con ID sintético y la rama inactiva en contract/unit usando repositorio aislado; runtime solo contra Aplicación inactiva ya existente si hay fixture autorizado, sin crear/desactivar Aplicaciones. | Estado HTTP/código estable; sin escritura ni filtración. Si no existe fixture inactivo, dejar explícito que el subcaso runtime no se ejecutó; nunca alterar catálogo para fabricarlo. |
| TP-011-10 Invariantes de asignación | AC-011-09 | Conteos/fingerprints correlacionados antes/después en tablas de vínculo. | Cero altas/cambios en RoleScreens/UserRoles/ApplicationUsers. |
| TP-011-11 UI texto y scroll | AC-011-10 | Desktop 1440×900 y móvil 390×844; navegador QA oficial, capturas, Unicode y overflow real. | Acentos legibles, último turno visible, composer utilizable; sin regresiones no autorizadas. |

## Evidencia requerida en todo intento

Recibo saneado preparado antes del caso con etapa, hora/elapsed, código/status, hash de candidato, estado/fixture, correladores completos en almacenamiento restringido y referencias de cleanup. No guardar secretos, bodies sensibles ni identificadores completos en chat. Registrar intento 1; el intento 2 es excepcional y debe explicar qué nueva señal mide. En respuesta incierta, status/view correlacionado antes de repetir mutación.

## Prioridad de limpieza

Solo registros sintéticos propios. Guardar `RoleId` y la identidad del fixture antes de cleanup; verificar que no tiene asignaciones; borrar únicamente el Role propio y confirmar ausencia por IDs exactos. No limpiar fixtures ajenos ni retener datos de catálogo por conveniencia. Si la limpieza exacta no es segura, detener ese subcaso antes de escribir y seguir pruebas independientes.

