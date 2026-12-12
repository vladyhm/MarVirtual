# Evidencia Development — T001-B vista Application

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `BLOCKED` para evidencia visual real; no se alcanzó el estado de captura.  
**Ruta solicitada:** `http://localhost:4200/administracion-accesos`.

## Preparación y accesos

- Se ejecutó `node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' preflight` antes de leer SECRET. Resultado: `FORM_HTTP=200 FORM_VISIBLE=true`.
- `npm start` indicó `Port 4200 is already in use`; no se levantó otra instancia. El formulario del servidor ya presente quedó acreditado por el preflight oficial.
- Preflight SQL autenticado, de solo lectura, conforme a WORKFLOW: `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"`. Resultado efectivo: `MarVirtualDb_Dev`, `marvirtual_dev`. La contraseña se leyó en memoria desde el bloque autorizado de `.secrets/Credenciales.env`, se usó solo como `SQLCMDPASSWORD` efímera y se restauró al terminar; ningún valor secreto apareció en salida.
- La configuración de desarrollo conserva proxy a `127.0.0.1:15009`. El listener observado fue `127.0.0.1:15009 LISTENING`, PID `7244`, proceso `ssh`. No se detuvo ni modificó. El intento de iniciar el DLL API local ya compilado no pudo enlazar por `AddressInUseException`/Socket 10048; no se cambió puerto, compiló ni publicó API.

## Sesión y click autorizado

Se usó `runLocalQaCase` del ejecutor oficial en contexto propio A-CHAT. La sesión confirmó login `200`, `my-screens` `200`, historial `200`, permiso de historial y ruta `/administracion-accesos`. La whitelist permitía solo `POST /api/RAG-MarVirtual/guided-conversation/v1/open`, `POST /api/RAG-MarVirtual/application-registration/v1/view`, `POST /api/RAG-MarVirtual/application-registration/v1/capture` y `POST /api/RAG-MarVirtual/guided-conversation/v1/cancel`, además de la limpieza normal de sesión del helper. No se permitió guardar/confirmar.

En el único click instrumentado de «Dar de alta una aplicación», la ruta observada fue:

| Método y ruta | HTTP | Resultado |
|---|---:|---|
| `POST /api/RAG-MarVirtual/guided-conversation/v1/open` | `404` | Apertura rechazada |
| `POST /api/RAG-MarVirtual/context/clear` | `204` | Limpieza de la sesión propia al cerrar el helper |

No se emitieron solicitudes `view`, `capture`, `confirm`, `save` ni `cancel`. La interfaz no llegó a mostrar el panel de captura. Un login diagnóstico posterior mostró que el nombre sintético y el comando inicial no aparecían en historial; con el `404` instrumentado queda confirmado que la apertura no creó conversación temporal. Se usó el identificador sintético previsto `Aplicación sintética T001-B`, pero no se envió porque el `open` fue rechazado.

## Viabilidad y límites

El frontend y la ruta protegida responden, y A-CHAT tiene acceso. El destino API actual devuelve `404` al endpoint versionado de apertura de Application; el flujo no dispone de backend activo para crear su conversación temporal. Por ese motivo no fue posible generar capturas `1440×900`/`390×844` ni medir computed styles del panel real. El componente solo se mostró en las pruebas TestBed sintéticas ya registradas; no se usó un mock como si fuera integración.

No se guardó/confirmó una aplicación, no se creó temporal, no hubo captura ni cancelación de negocio. No se cambió código, harness, tests, runner, API, perfiles, SQL de negocio, design references o CURRENT_TASK. Sin QA Tester, smoke, despliegue, commit ni push.
