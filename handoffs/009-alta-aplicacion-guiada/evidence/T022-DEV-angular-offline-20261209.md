# Evidencia Development — T022 Angular offline

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development  
**Entorno:** Vitest/Angular TestBed; API de Application controlada con mocks. No se levantó app, navegador, API ni SQL.

## Ejecución

Comando, desde `D:\Proyectos\MarVirtualPlatform\MarVirtualWeb`:

```powershell
npx ng test --watch=false --include='src/app/features/access-admin/pages/access-admin-page.spec.ts'
```

Resultado: **PASS**, 1 archivo y 39 pruebas. La prueba `SPEC009 T022 muestra las preguntas/respuestas solo como turnos de chat y captura sin buscar el catálogo` amplía el caso TestBed SPEC009 ya existente, sin crear una segunda suite.

## Verificaciones observadas en el DOM controlado

- `.ai-chat` presenta el comando, la pregunta inicial, la pregunta Código, las respuestas del usuario y la confirmación del resumen como turnos de conversación.
- `.ai-history-card` presenta Timeline, Nombre/Código aceptados y botones Cancelar/Guardar; no contiene burbujas `.ai-msg` ni repite las preguntas/comandos.
- Durante las dos llamadas `capture`, el API controlado no recibe `status` ni `confirm`; no se llama el chat normal (`sendMessage`), no se reabre una conversación y no se recarga la lista de conversaciones después del baseline tomado tras la apertura.
- Nombre y Código sí aparecen en el Timeline como valores de estado aceptados; la prueba distingue esos datos de los turnos de pregunta/respuesta del chat.

## Alcance y limitaciones

Esto verifica renderizado/dispatch de la página con API controlada y no ejecuta catálogo real. La ruta del servicio expone operaciones tipadas de flujo; la prueba confirma que el componente solo usa `capture` durante la captura y no activa consulta de estado/confirmación/chat/lista. No acredita una llamada HTTP real, comportamiento visual por viewport, smoke, autorización API ni persistencia SQL.

`git diff --check -- src/app/features/access-admin/pages/access-admin-page.spec.ts`: `PASS` (sin salida).

SHA-256 de las fuentes de referencia de esta prueba:

| Archivo | SHA-256 |
|---|---|
| `src/app/features/access-admin/pages/access-admin-page.spec.ts` | `F778826C86E1432895880C3CF50BF87501383DE3C615CCB0DD8F170EBF78EA7E` |
| `src/app/features/access-admin/services/application-registration-api.service.ts` | `EE0146FCEAE5B10E6B66F2A67258B1C0124D9EEEAC4F96F64DBA3427087F517F` |
| `src/app/features/access-admin/pages/access-admin-page.html` | `14689F885C361A1953C1E6CDB6FE14413E86031C0E4154633600EA5ED57E4A83` |
