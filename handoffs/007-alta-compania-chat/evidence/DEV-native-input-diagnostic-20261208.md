# Diagnóstico documental de entrada nativa de Windows

Fecha de referencia del host: `2026-12-08T00:06:59.1824421-06:00` (America/Mexico_City). Máquina: `LAPTOP-IB8A5DHH`. Responsable: Developer `developer_spec007_fixture`. Esta entrega es documental: no hizo llamadas Browser/Native, no cambió configuración o permisos y no reactivó Computer Use.

## Hallazgo

Coordinator informó que `cua.listWindows()` fue detenido alrededor de las 00:03 por el control de Escape físico, mientras el acceso DOM/AX de IAB había funcionado por separado. Se conserva esa clasificación: parada de entrada nativa comunicada por el runtime. No es un fallo de Google, de credenciales ni de autorización de Faro. Este agente no volvió a sondear la interfaz para confirmar un cambio de estado.

No se acreditó un comando soportado que limpie esta cancelación o reanude automáticamente la entrada nativa en el mismo turno. No corresponde tratarla como timeout, resetear el helper, modificar marcadores, reiniciar procesos o cambiar políticas para intentar eludirla. La disponibilidad anterior de IAB DOM/AX no revoca la orden explícita de detener Computer Use en el turno de Coordinator.

## Fuentes consultadas

1. Skill [openai-docs](C:/Users/vlady/.codex/skills/.system/openai-docs/SKILL.md): indica consultar las guías vigentes para el comportamiento de Codex y comprobar las capacidades efectivas antes de afirmarlas.
2. Guía instalada [Computer Use: Interrupted Turns](C:/Users/vlady/.codex/plugins/cache/openai-bundled/computer-use/26.1201.41126/docs/guidance.md:249): «If Computer Use reports that the turn ended or that the user stopped Computer Use, stop issuing app input.» Su recuperación por timeout y handles obsoletos es para otras clases de error; no describe un restablecimiento de una parada del usuario.
3. [Guía oficial de Computer Use](https://learn.chatgpt.com/docs/computer-use): en Windows opera sobre el escritorio activo y utiliza la entrada de primer plano; el usuario puede detener la tarea. Para iniciar una tarea admite un mensaje que solicite Computer Use y concrete el objetivo. La página no documenta un mecanismo de reanudación de cancelación por Escape. El control de aplicaciones y sus permisos es independiente del acceso al navegador integrado; no se cambia aquí.
4. [Issue público #60301 en openai/codex](https://github.com/openai/codex/issues/60301): otro usuario informó una cancelación similar tras renovar autorización; en un turno posterior explícitamente solicitado se recuperó sin reiniciar ni alterar el helper. Es un reporte abierto, no una causa confirmada ni una reparación garantizada. No demuestra que el Escape de este ambiente sea antiguo o falso.

## Acción puntual, si el PO quiere devolver el control

En `LAPTOP-IB8A5DHH`, dentro de Codex Desktop para Windows, el PO debe volver a este mismo chat de Tribu 07 y enviar un mensaje explícito que autorice reanudar el control de entrada nativa para las pruebas en **el @Browser integrado de este chat**, por ejemplo: «Reanuda la entrada nativa de Windows para las pruebas en el @Browser de Tribu 07». Esto abre un turno posterior con intención renovada; no es un nuevo login ni pide contraseñas.

Esta acción propuesta se apoya en la forma documentada de iniciar una tarea y en la obligación de detenerse tras la cancelación; no hay evidencia que garantice que por sí sola repare un problema persistente del runtime. Coordinator debe respetar la parada del turno actual y, únicamente después de esa nueva instrucción, comprobar el control con el mecanismo aprobado y una observación nueva. Si aparece otra vez la misma parada, debe conservar el bloqueo y reportar el error exacto, sin utilizar otro navegador, automatización alternativa o restablecimientos no acreditados.

No se requiere volver a iniciar sesión, revelar la cuenta, habilitar permisos adicionales de Faro o cambiar la autorización del chat. Tampoco se prescribe reiniciar la aplicación ni borrar su estado. No se enviará esta acción al PO como una solicitud de credenciales.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Devolver control de entrada nativa, si desea reanudarlo | PO | Runtime informó parada; no se ha renovado aquí | En la máquina y app indicadas, enviar instrucción explícita de reanudación en Tribu 07, sin nuevo login |
| Comprobar entrada nativa tras nueva instrucción | Coordinator / Tester en Tribu 07 | Solo en un turno posterior autorizado; recuperación no garantizada | Observar de nuevo mediante herramientas aprobadas; detenerse si se repite el rechazo |
| Continuar trabajo independiente | Developer y Coordinator | Documentación/SQL read-only no dependen de entrada nativa | Usar la comprobación de propiedad entregada y mantener separadas las capas de QA |
