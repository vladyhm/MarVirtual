# Referencias visuales — SPEC 010 Alta guiada de Pantallas

**Estado:** referencias heredadas; comparación visual de SPEC010 aún no ejecutada.

| Elemento | Referencia existente | Requisito SPEC010 | Verificación |
|---|---|---|---|
| Panel/título | Captura lateral de SPEC008/009 | Texto «Capturando Pantallas» y distribución aprobada de chat/panel | Comparar captura aprobada y Angular en mismo viewport/estado |
| Timeline | Plantilla Angular timeline.component.html; referencia SPEC008 | Reusar markup/geometría, línea y secuencia; no crear widget | Capturar estados pendientes/completos desktop/móvil |
| Círculo | .border-circle::before de style.css y SPEC008 | Círculo original; verde al aceptar paso | Computed styles y captura por etapa |
| Alerta | Plantilla ui-alerts.html «Link Color» y equivalente Angular | Azul durante captura; verde solo tras COMMITTED confirmado | Contrastar estado visible con respuesta API |
| Chat/composer | Componentes features/access-admin y SPEC009 | Mensajes siguen en chat; respuesta no va a búsqueda general; restaurar scroll/selección | Capturas, DOM y trazas saneadas |
| Guardar/Cancelar | Convenciones Bootstrap de SPEC008 | Reusar variantes y estados aprobados; sin estilo nuevo | Adjuntar fuente PreClinic/Angular exacta antes de READY_FOR_DEV |

## Límites

Referencia heredada no aprueba variaciones nuevas. Antes de implementar, Coordinator enlaza captura fuente exacta y Development identifica archivo/clase/token/variante por pieza. No editar estilos de SPEC008/009 ni atribuir QA parciales como verificación de SPEC010.
