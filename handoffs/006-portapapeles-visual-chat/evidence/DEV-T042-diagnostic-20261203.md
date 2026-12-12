# Diagnóstico sintético de consultas T042

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Ambiente:** LocalDB temporal FaroSpec005 con cuentas y aplicaciones sintéticas.

## Primera reproducción de recorrido completo

- «Tráeme los usuarios de HINEBA y a qué tienen acceso»: PASS; la consulta llegó al SP con `APPLICATION_USER/RIGHT_TO_LEFT`, filtro `HINEBA` y presentó los dos usuarios sintéticos activos.
- «Busca al usuario de Carlos Delgado»: FAIL reproducible con un registro sintético cuyo nombre era `Carlos Santiago Delgado`. La búsqueda exacta como frase contigua devolvió cero filas aunque el resolver conservó el sujeto `Carlos Delgado`.
- «Qué roles tiene vladyhm@gmail.com en REVANNCHA»: el resolver conservó el correo y el filtro. La ejecución local completa también devolvió sólo el rol de REVANNCHA para un usuario sintético equivalente.

## Causa y corrección

El SP aplica `LIKE '%<SubjectQuery>%'` sobre el nombre completo; por eso no encuentra una solicitud con nombre y apellido no contiguos por un segundo nombre. El API ahora intenta primero la consulta exacta original. Sólo si no hay filas, si se trata de una búsqueda de usuario por `APPLICATION_USER/RIGHT_TO_LEFT` y el sujeto tiene entre dos y cinco tokens de nombre permitidos, consulta cada token por separado e intersecta las identidades estructuradas (`LeftIdentity`, con fallback a código/nombre). Conserva el filtro de aplicación si está indicado. No cambia el SP, SQL persistente, permisos ni la lógica de selección.

## Resultado final

Después del fix, la LocalDB completa pasa 45/45, SPEC006 23/23 y SPEC004 7/7. Casos nuevos cubren filas, proyección y aplicación seleccionada, además de los filtros. Build: 0 errores; 6 avisos NU1902/NU1903 de ImageSharp ya registrados. El paquete exacto está en `SPEC006-T042-20261203-r1.tar.gz`; hash `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`; aún no se envió.
