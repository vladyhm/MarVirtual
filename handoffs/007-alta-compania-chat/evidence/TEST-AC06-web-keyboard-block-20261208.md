# AC06 Web — resultado parcial del control de teclado

**Fecha:** 2026-12-08 06:39, America/Mexico_City  
**Productor:** Tester, prueba propia en el @Browser/IAB de Tribu 07  
**Caso:** AC-007-06, intento negativo A-SIN-CHAT en WEB  
**Estado:** BLOCKED antes de autenticación; el subchequeo inocuo de teclado pasa.

## Comprobación inicial

- `cua.getState()` enumeró el browser integrado `iab` ID 2, sin pestaña abierta en el turno de Tester. No informó error de `physical Escape`.
- Se abrió `/login` en una pestaña nueva del mismo IAB, sin navegador alterno. El DOM mostró el formulario normal ELFARO DEV.
- En el campo de usuario se escribió `QA` y se borró con Ctrl+A/Backspace. El estado AX confirmó primero el campo no vacío y después vacío. El botón de login permaneció deshabilitado. No se envió el formulario, mensaje ni consulta.

## Límite observado

Al inspeccionar el canal nativo, la captura de la ventana seleccionada como Codex/ChatGPT presentó una ventana externa con Faro ya autenticado como usuario personal y un diálogo del navegador para guardar la contraseña. Se detuvo la acción antes de tocar esa ventana. La imagen se descartó y no se guarda; no se transcribe ni registra ningún dato de cuenta personal.

No apareció el mensaje «entrada pausada por Escape» ni una excepción de entrada nativa. La comprobación no pudo continuar de manera segura porque la ventana nativa visible no coincidía con el formulario `/login` del IAB. No se leyó SECRET, no se introdujo ninguna credencial, no hubo login A-SIN-CHAT y no se comprobó el rechazo API del alta.

## Dictamen por dimensión

| Dimensión | Resultado |
|---|---|
| Teclado inofensivo en campo IAB | PASS: `QA` insertado y borrado; sin envío |
| Autenticación A-SIN-CHAT WEB | NO EJECUTADA |
| Autorización WEB para el alta | NO EJECUTADA; no atribuir PASS |
| Cambios de datos/permisos | Ninguno; no se creó compañía |
| Bloqueo | Mapeo de entrada nativa al IAB del chat; no es bloqueo de Google o SECRET |

Para continuar, Coordinator debe resolver cuál ventana nativa corresponde al IAB del mismo chat y comprobarla antes de cargar campos SECRET. No usar la ventana personal mostrada. La membresía temporal PO-021 se conserva hasta terminar todos los casos negativos web.

## Addendum — reintento desde el runtime de Tester

**2026-12-08 06:44, America/Mexico_City.** Coordinator indicó la app nativa Codex windowId 262924 y el IAB browser 2/tab 1. La lectura AX nativa de la app sí mostró el panel de Tribu 07 y un formulario `/login` vacío en una de sus pestañas, con botón deshabilitado. El binding de la pestaña falló exactamente con `Browser is not available: 2`; el click AX al campo devolvió `coordinate input geometry is unavailable`. La captura de la app mostró una ventana Chrome externa en el chat Faro autenticado, no el login IAB. No se interactuó con esa ventana.

No apareció error `physical Escape`. Sin `Probe`, lectura de SECRET ni pegado, no se intentó login. Autenticación y autorización WEB de A-SIN permanecen NO EJECUTADAS. El intento de `markHandoff()` también devolvió `Browser is not available: 2`; el IAB se dejó sin manipular más. La captura no se guardó por corresponder a la ventana externa.

## Addendum — nuevo intento AC06 en runtime Tester

**2026-12-08, America/Mexico_City.** El inventario CUA de este turno solo enumera Chrome externo y no incluye un browser IAB. `cua.getBrowser({id:"iab"})` devolvió exactamente `Browser is not available: iab`. No se usó Chrome ni se abrió otro navegador. Al no poder enlazar el IAB, no se pudo revisar su formulario ni escribir/borrar `QA` en este turno; el chequeo previo exitoso permanece como resultado anterior.

No se leyó SECRET, no se introdujeron credenciales, no se intentó login A-SIN ni la llamada de alta. No hubo cambio de datos/permisos ni error de Escape observado. Autenticación y autorización WEB siguen NO EJECUTADAS.
