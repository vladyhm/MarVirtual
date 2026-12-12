SPEC006 Chat68 fix05 — evidencia focal Development
Fecha/zona: 2026-12-04 · America/Mexico_City

Candidato
- Paquete: SPEC006-Chat68-fix05.tar.gz
- SHA-256: EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80
- Runbook Preparar: PASS; tag mantarraya-dev:rel-eb511ae95da899ed02d53b8d48cb93d33f84554b470e259253158fb6a883dc80; manifiesto Docker sha256:b036aaa609e8e638d0fe5bd02f3ec7fd4a462a503e53a7b8a1192ea8a0dd42dd. El runbook confirma “Imagen preparada, API sin cambios”. No se ejecutó Enviar; fix04 sigue activo.
- Sin cambios SQL/SP, datos, permisos, Angular, Foundry, Azure, producción, SSH, túnel ni servicios activos.

Cambios incluidos
- Resolver «Roles» como seguimiento del usuario/aplicación cuando hay contexto vigente; «Dame todos los roles» conserva prioridad de catálogo global.
- «A qué aplicación pertenece esta pantalla» resuelve el sujeto desde el contexto válido SCREEN_ROLE/LTR o APPLICATION_SCREEN/RTL.
- Homónimos USER usan el username estructurado de las filas para distinguir opciones y generar IDs opacos efímeros; la etiqueta visible conserva username/nombre y la inserción usa el username exacto. No se inventa ni publica Users.Id.
- Se corrigió la comprobación de referencias de aclaración: las opciones USER se presentan en SelectableContent.Items, no en Groups.

Verificaciones realizadas
- `dotnet run --no-restore --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 failed queries"`: PASS 2/2. Incluye dirección/filtros de casos 23, 24, 42, 43, 46, 47, 55, 57, 58; precedencia explícito/contexto/global; referencias USER con IDs distintos y texto de inserción exacto.
- `dotnet run --no-restore --project Mantarraya.Auth.Api.Tests -- --spec005-local D:\Proyectos\API_dev`: regresión local aislada SPEC006 Chat68 PASS, incluyendo seguimiento de homónimo al elegir username; 61 PASS en el harness y 1 FAIL ajeno (`descripción de rol User ... ELFARO`, HTTP 503). El harness crea y elimina una base LocalDB temporal, no usa MarVirtualDb_Dev.
- Suite `--filter SPEC006`: 59 PASS / 1 FAIL en la matriz Q022 de formas comunes, consulta “Dame roles de usuario QA-Registro-42…”. Esta falla está fuera de los 12 casos asignados; no se alteró la gramática central.
- No se hizo retest de Tester ni se cambió el dictamen QA.

Salida focal:
