# Defectos — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

No se ejecutó producto; no hay defectos funcionales demostrados ni IDs DEF
emitidos. Las condiciones de preparación A-006-01..04 se registran en
`specs/006-portapapeles-visual-chat/analysis.md`; no se presentan como defectos QA.

## Reportes del PO incorporados a T038–T040

- **PO-REP-006-001:** “dame las compañías/aplicaciones/pantallas/roles/usuarios/dispositivos” (incluye evidencia “dame las aplicaciones”) queda cubierto localmente por intent determinista; prueba API sintética Development PASS, despliegue/Tester pendientes.
- **PO-REP-006-002:** usuarios por rol+aplicación conserva ambos filtros; `FARO_ADMIN-ELFARO` separa rol/app y `FARO_ADMIN de HINEBA` respeta HINEBA, que carece de esa asignación. Resolución/proyección sintética Development PASS; QA independiente pendiente.
- **PO-REP-006-003:** “dame los roles de”, “roles de” y “dime los roles de <correo>” resuelven el email y agrupan asignaciones por aplicación. Resolver/proyección sintética Development PASS; QA independiente pendiente.

Los nombres de reporte no representan dictamen Tester. El candidato nuevo no se activó porque la aprobación existente de envío identifica exclusivamente el SHA T037.

## DEF-006-007 — listado genérico eclipsaba el seguimiento contextual

- **Reportado/confirmado:** 2026-12-02 · America/Mexico_City; caso T005-26/30 reejecutado con controlador actual y LocalDB sintética.
- **Entrada afectada:** 58 (`Roles`) después de una selección contextual; la misma precedencia amenazaba otras respuestas breves reconocidas como catálogos.
- **Esperado:** ejecutar `TryFollowUp` con relación, usuario y filtros previos antes de interpretar el término como listado global; no llamar a Foundry para ese seguimiento.
- **Observado inicialmente:** 39/40 LocalDB; la intención genérica “Roles” interceptó el seguimiento que debía ser `ROLE_USER`.
- **Causa/capa:** orden de resolución API; el resolver genérico de catálogo se invocaba antes del follow-up.
- **Corrección:** prioridad `TryFollowUp(question, context)` antes de `TryResolveEntityCatalogListingQuestion(question)`, después de resolvers más específicos. No cambió contrato SQL, interfaz ni alcance de permisos.
- **Regresión/retest:** LocalDB efímera 40/40 y suite SPEC006 23/23; incluye seguimientos Roles/Aplicaciones/Dispositivos y Roles sin contexto. Tester ejecutó aparte Angular All 22/22, que no es prueba API integrada.
- **Estado:** corregido en fuente; pendiente Preparar/Enviar de SHA r4, retest API DEV y ejecución C. Candidato API `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864` no activo. Mantener PARTIAL hasta integración.

## DEF-006-008 — follow-up “Todas” y contexto expirado

- **Reportado:** instrucción PO Chat68, entrada 61 y criterio “contexto caducado pide seleccionar de nuevo”.
- **Esperado:** “Todas” continúa sólo la relación, filtros y autorización vigentes; sin contexto pide aclaración; en conversación cuyo contexto caducó solicita seleccionar/escribir de nuevo y no devuelve historial ni catálogo global.
- **Observado antes:** no había resolución determinista de “Todas”; un término corto tras expiración podía pasar al resolver de catálogo global.
- **Causa/capa:** resolver follow-up/context API; el SP de lectura oculta contexto expirado, mientras la ruta genérica aún podía aceptar términos cortos.
- **Corrección:** nuevo Q-016/FR-036 y T041 en SPEC006; resolver `Todas` preservando filtros del contexto; guard basado en conversación previa + intención relacional para caducidad; aclaración sin contexto. Sin cambios SP/SQL.
- **Retest:** Development 41/41 LocalDB; SPEC006 23/23, SPEC005 43/43, SPEC004 7/7. Tester reconstruyó base sintética y repitió 41/41, incluyendo CT-49/50. No capa C.
- **Estado:** corregido/verificado sintéticamente. Paquete r5 espera aprobación SHA exacta; C y ejecución Chat68 completa siguen PARTIAL/BLOCKED.

**Nota final de DEF-006-008 (T041):** se agregó regresión para no interpretar un “Roles” aislado como respuesta suficiente a “Todas” sin contexto. El API conserva la aclaración de relación, sin consulta global ni llamada al clasificador. Final LocalDB Development/Tester 41/41 y regresiones 23/23, 43/43, 7/7; paquete final r6 descrito en DEV-006-032. C aún no validada.

## DEF-006-009 — padding de Badge no coincide con la plantilla Angular

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Detectó:** Tester, TEST-006-017. **Criterio:** CT-006-23 / Q-003.
- **Reproducción:** iniciar el candidato Angular sintético `spec006-angular-20261202-224130`; abrir el estado ocupado del Badge; leer `computed-styles.json` de `retest-All-20261202-233222`.
- **Esperado:** `Plantilla/angular/src/assets/scss/components/_badge.scss`: padding `0.25rem 0.45rem` (4 px × 7.2 px a raíz 16 px), manteniendo `badge bg-secondary` y el resto de los valores nativos.
- **Observado:** padding computed `3.675px 6.825px`. El fondo `rgb(0,211,199)`, texto blanco, 10.5 px/700, línea 10.5 px y radio 4.8 px coinciden con los tokens/valores indicados; el padding no.
- **Impacto/estado:** CT-006-23 `FAIL`; corrección de Development y retest visual pendientes. No rediseñar, cambiar color, sustituir Badge ni inventar estilos; el valor de padding debe seguir el recurso de plantilla aprobado.
- **Límite tipográfico asociado:** `Inter` no se pudo renderizar sin Google Fonts; no existe archivo Inter en los assets locales revisados. La familia efectiva fue Arial. Mantener esto PARTIAL hasta recurso local aprobado o decisión PO; no descargar ni sustituir fuente unilateralmente.
- **Evidencia:** `evidence/TESTER-Chat68-visual-diff-20261202.md`, `evidence/retest-All-20261202-233222/visuals/{badge-context.png,computed-styles.json,angular-desktop.png,angular-mobile.png}`.
- **Responsable/acción:** Development localiza y corrige el uso exacto del SCSS original para el Badge y aporta recortes/computed en ambos viewports; después Tester retesta CT-23. Sin cambios SQL, API, permisos, producción ni Figma.
Retest TEST-006-018 — 2026-12-02 · America/Mexico_City: Development aplicó en el componente de relaciones padding: 0.25rem 0.45rem y vertical-align: middle del original PreClinic _badge.scss; Tester, sobre el manifest Angular DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A, confirmó computed 4px 7.2px y middle, 22/22 interacciones PASS. DEF-006-009 resuelto en el candidato local para padding/alineación. No afirma despliegue DEV. CT-006-23 continúa PARTIAL por Inter renderizada como Arial y comparación incompleta de estados; el FAIL TEST-006-017 permanece como historial.

## DEF-006-010 — consultas de usuarios/roles seguían respondiendo vacío

- **Reportado:** PO, captura del 2026-12-03. Frases: «Tráeme los usuarios de HINEBA y a qué tienen acceso» y «Busca al usuario de Carlos Delgado» mostraban “No encontré registros activos…”. El mismo bloque requiere conservar «Qué roles tiene vladyhm@gmail.com en REVANNCHA».
- **Capa/causa:** r6 activo no incluía el resolver determinista añadido localmente después de r6. La reproducción de LocalDB además detectó que el SP de lectura compara el nombre completo con una subcadena contigua: `Carlos Delgado` no coincide con `Carlos Santiago Delgado`.
- **Esperado:** la primera frase ejecuta `APPLICATION_USER/RIGHT_TO_LEFT`, sólo sobre HINEBA; la segunda busca los tokens del nombre sin perder identidad ni mezclar homónimos; la tercera mantiene el correo y filtro REVANNCHA, excluyendo otras aplicaciones.
- **Corrección local:** resolvers deterministas para las expresiones de aplicación y rol por email; fallback acotado sólo tras cero filas exactas, para nombres de 2–5 tokens, con intersección de identidades de usuario estructuradas. No se cambia SQL/SP, autorización, permisos, selección o texto de otras respuestas.
- **Pruebas Development:** build 0 errores/6 avisos preexistentes; SPEC006 23/23; LocalDB efímera 45/45; SPEC004 7/7 PASS. Los fixtures verifican usuarios HINEBA, `Carlos Santiago Delgado` devuelto por “Carlos Delgado” y el único rol sintético de REVANNCHA para `vladyhm@gmail.com`. Logs y diagnóstico en `DEV_REPORT.md` DEV-006-036 y `evidence/DEV-T042-*.txt`.
- **Estado:** corregido en source local postr6. Candidato `evidence/SPEC006-T042-20261203-r1.tar.gz`, SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`; **no enviado**. Requiere aprobación del PO de este SHA exacto antes del runbook. QA integrado sigue BLOCKED hasta deploy, identidad sintética y fixture/reset QA.
- **Límites:** no se consultó el catálogo real, SQL DEV ni cuentas personales; no hubo migración, producción, cambios de seguridad, commit o push. La suite API completa tuvo 16 fallos de referencias a otros repositorios/SPEC ausentes, fuera de este bloque; no se declara su PASS.

## DEF-006-011 — preguntas «pantallas del rol FARO_ADMIN-ELFARO» sin resultados

- **Reportado:** PO, 2026-12-03; dos variantes exactas retornaban «No encontré registros activos…»: «a que pantallas tiene acceso con el rol FARO_ADMIN-ELFARO» y «El rol FARO_ADMIN-ELFARO a que pantallas tiene acceso?».
- **Esperado:** resolver la relación pantalla↔rol con el rol FARO_ADMIN y el ámbito ELFARO, devolviendo las pantallas realmente enlazadas y conservando una referencia ROLE seleccionable.
- **Causa/corrección:** el resolver no reconocía la formulación de pregunta con «con el rol» ni la variante con «El rol» al inicio. T044 incorpora ambas formas al intent `SCREEN_ROLE`, extrae el ámbito `ELFARO`, conserva la proyección estructurada y la etiqueta de selección compuesta rol-aplicación. Sin cambio SQL/SP ni permisos.
- **Verificación integrada Tester:** CT-006-54, R1/R2 PASS con rol/pantalla sintéticos; R3 PASS para resultado→caja→inserción en borrador→envío explícito, preservación del texto y cero llamadas antes del envío. Evidencia `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`.
- **Estado:** corregido en T044 y demostrado desde Angular→API DEV con fixture sintético. Las 68 preguntas completaron HTTP 200 en la corrida referenciada, pero su revisión de contenido permanece pendiente. No marcar toda la suite PASS ni cerrar SPEC006.

## DEF-006-012 — listados genéricos de compañías y aplicaciones recortados por CompanyApplications

- **Detectó:** Tester, revisión funcional Chat68 TEST-006-028, 2026-12-03.
- **Casos:** 27, 28, 33 y 39.
- **Esperado:** “Dame las compañías” devuelve las GeneralCompanies activas (5); “Dame las aplicaciones” y “Dame las aplicaciones que tenemos” devuelven las Applications activas (10), según la expectativa de la matriz y el modelo e-R.
- **Observado:** casos de compañías devuelven 4 y de aplicaciones 6; intent `COMPANY_APPLICATION`. La base sólo tiene 4 compañías vinculadas y 6 aplicaciones distintas dentro de esa relación. El `INNER JOIN` relacional omite compañías/apps activas sin ese vínculo.
- **Capa/impacto:** resolución de catálogo genérico hacia una relación, en vez de consultar la entidad solicitada. Corregir separado de las consultas explícitas “aplicaciones habilitadas para la compañía”.
- **Estado:** FAIL integrado; asignar a Development para resolver listado genérico de entidad conservando los filtros explícitos de relación. Retest con la DB compartida y conteos exactos.

## DEF-006-013 — “pantallas de HINEBA” no usa el tipo de relación para resolver la aplicación

- **Detectó:** Tester, TEST-006-028, 2026-12-03; caso 42.
- **Esperado:** por la relación solicitada (Aplicación→Pantallas), tratar HINEBA como aplicación y mostrar sus 4 pantallas activas. La consulta “aplicaciones de HINEBA” conserva la interpretación distinta como GeneralCompany porque pide Company→Applications.
- **Observado:** `clarify`, con 10 opciones, aunque “pantallas” determina la relación y existe HINEBA como app; DB registra 4 pantallas activas en esa app.
- **Estado:** FAIL integrado. Development debe priorizar tipo/relación de la consulta al resolver el nombre; retest de ambos sentidos para evitar regresión de caso 19.

## DEF-006-014 — consulta de roles por nombre homónimo entrega vacío antes de desambiguar

- **Detectó:** Tester, TEST-006-028; esperado acordado por PO para caso 55.
- **Esperado:** pedir cuál cuenta antes de filtrar sus roles; hay dos cuentas sintéticas homónimas miembros de HINEBA. No asumir identidad ni devolver cero como si el nombre fuera único.
- **Observado:** respuesta vacía, `ROLE_USER`, sin aclaración. La DB confirma 2 membresías activas HINEBA para los homónimos y 0 aristas de rol; el resultado vacío pierde el estado de ambigüedad.
- **Estado:** FAIL integrado. Development debe desambiguar candidatos de usuario antes de ejecutar ROLE_USER; después conservar el filtro HINEBA. Retest selección de cada cuenta y regresión de correo exacto.
