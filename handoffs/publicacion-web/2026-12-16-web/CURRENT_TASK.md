# Publicación Web ElFaro → API TEST

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable: Development. Estado: PUBLICADO_WEB / GOOGLE_BLOCKED. Controles L3 de acceso; no QA independiente ni cierre SDD.

Orden directa PO: «Compila nuestro proyecto Angular y apúntalo [a API TEST] ... El Angular vivirá en ElFaro, ahí publícalo ... el login de usuario y password no debe ir ... solo ... GOOGLE». Autoriza destino Web `$web/ElFaro/` de `marvirtualweb` y consumo de `mantarraya-auth-api-test`. No es publicación de SPEC014 al destino Mac ni reapertura/cierre de SPEC003; el selector se conserva.

Bloque/tareas: configurar entorno Angular de producción, reutilizar login Google existente sin formulario DEV, base href `/ElFaro/` y rutas hash para alojamiento estático; ejecutar build/pruebas; respaldar prefijo remoto ElFaro; publicar únicamente ese prefijo y verificar HTTP/recursos/pantalla/login preparado. Ajustes necesarios acotados a configuración pública de Google y orígenes del login en API TEST, conservando snapshot anterior. No modificar HINEBA ni su API/DB, archivos fuera de ElFaro, usuarios, grants, cliente OAuth de Google, secretos, SQL de negocio, código API, commit o push.

Criterios: producción consume `/api` del host TEST, no Swagger; sin UI ni llamada de login usuario/password en los bundles publicados; login Google reutilizado; archivos publicados con huella verificada; rutas/recursos bajo ElFaro; reporte real de dependencias no verificables. La autenticación completa de una cuenta Google requiere interacción/identidad propia y autorización del origen en Google; no se simula PASS.

Preflight: cuenta `marvirtualweb`, grupo `rg-mantarraya`, sitio estático `https://marvirtualweb.z9.web.core.windows.net/`; CORS de plataforma TEST permite mar-virtual.com/www y origen Storage. Prefijo ElFaro solo contiene Test.txt. Rutas Google presentes en OpenAPI TEST. Faltan Auth:Google:ClientId y Cors:AllowedOrigins en App Settings; ajustes públicos necesarios para el destino aprobado. TEST comparte SQL con HINEBA: no preparar ni resetear fixtures de negocio. Los nonces de preparación del login son parte del flujo de autenticación solicitado.

Git Web: main, HEAD 5476fe7b99fb2f415d708b510d432cf010bfef5a, cambios previos conservados. La referencia visual es la pantalla Google de producción existente; sin rediseño. Antes de publicar se validará la candidata exacta.

Actualización 2026-12-16T12:15:56.611332-06:00: build PASS; 197 pruebas PASS; 22 recursos HTTP/SHA PASS; Chrome escritorio/móvil sin usuario/password. Google challenge401: aplicación ELFARO ausente y cuenta indicada sin membresía/rol. Propuesta SQL preparada, no ejecutada; publicación Web completada. Ver DEV_REPORT.md.
