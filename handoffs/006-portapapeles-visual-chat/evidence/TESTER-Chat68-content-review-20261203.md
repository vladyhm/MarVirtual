# Cotejo funcional Chat68 contra MarVirtualDb_Dev

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Candidato:** API T044 por Angular localhost:4200. **Estado:** revisión por contenido parcial; no es dictamen global de cierre.

## Fuente y límites de evidencia

- Corrida original: `TESTER-Chat68-DEV-T044-final11-20261203.json` conserva observación estructurada por pregunta (intent, tipo de respuesta, conteos, flags sintéticos, hash del texto), pero no conserva el texto ni las filas renderizadas. No se atribuyen verificaciones de nombres/valores que el artefacto no permite reconstruir.
- `Invoke-Spec006DevFixture.ps1 -Action Verify` (solo lectura) respondió `VERIFY_PASS`: 1 compañía, 2 aplicaciones sintéticas, 4 usuarios, 6 roles, 6 pantallas, 4 vínculos compañía-app fixture, 14 membresías, 6 asignaciones usuario-rol, 6 vínculos rol-pantalla y 1 dispositivo.
- Consultas SQL adicionales fueron `SELECT` de agregados solamente, con SSMS cerrado. No se emitieron nombres, correos, tokens ni IDs personales. Conteos observados: compañías activas 5; aplicaciones activas 10; pantallas activas 27; roles activos 23; usuarios activos/no bloqueados/no eliminados 72; usuarios activos con activación de email/ventas 54; usuarios HINEBA 15; apps habilitadas para GeneralCompanies HINEBA 4; compañías con apps habilitadas 4; aplicaciones distintas en esas relaciones 6; dispositivos activos elegibles 97.
- Consulta agregada de fixture: 2 homónimos sintéticos activos como miembros HINEBA, 0 aristas de rol para ellos; User01 tiene 1 dispositivo activo y User04 0.

## Resultado por cada entrada

| Caso | Intent / tipo observado | Conteo mostrado (items/grupos) | Cotejo y dictamen |
|---:|---|---:|---|
| 01 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 02 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 03 | APPLICATION_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 04 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 05 | APPLICATION_SCREEN / results | 8/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 06 | APPLICATION_SCREEN / results | 8/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 07 | APPLICATION_SCREEN / results | 2/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 08 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 09 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 10 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 11 | ROLE_USER / results | 5/5 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 12 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 13 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 14 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 15 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 16 | ROLE_DESCRIPTION / results | 0/6 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 17 | ROLE_DESCRIPTION / results | 0/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 18 | APPLICATION_USER / results | 15/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 19 | COMPANY_APPLICATION / results | 4/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 20 | ROLE_DESCRIPTION / results | 0/3 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 21 | ROLE_DESCRIPTION / results | 0/4 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 22 | ROLE_DESCRIPTION / results | 0/4 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 23 | SCREEN_ROLE / results | 6/6 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 24 | SCREEN_ROLE / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 25 | USER_PHONE / results | 0/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 26 | USER_EMAIL / results | 0/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 27 | COMPANY_APPLICATION / results | 4/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 28 | COMPANY_APPLICATION / results | 6/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 29 | APPLICATION_SCREEN / results | 27/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 30 | ROLE_DESCRIPTION / results | 0/23 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 31 | APPLICATION_USER / results | 72/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 32 | USER_DEVICE / results | 97/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 33 | COMPANY_APPLICATION / results | 6/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 34 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 35 | ROLE_USER / empty | 0/0 | **PASS.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 36 | ROLE_USER / results | 5/5 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 37 | ROLE_USER / results | 5/5 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 38 | ROLE_USER / results | 5/5 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 39 | COMPANY_APPLICATION / results | 4/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 40 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 41 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 42 | clarify / clarification | 10/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 43 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 44 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 45 | SCREEN_ROLE / results | 6/6 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 46 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 47 | SCREEN_ROLE / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 48 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 49 | APPLICATION_USER / results | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 50 | APPLICATION_USER / results | 1/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 51 | USER_DEVICE / results | 1/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 52 | USER_DEVICE / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 53 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 54 | clarify / clarification | 2/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 55 | ROLE_USER / empty | 0/0 | **FAIL.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 56 | USER_VISIBLE_SCREENS / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 57 | APPLICATION_USER / results | 2/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 58 | ROLE_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 59 | COMPANY_APPLICATION / results | 2/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 60 | USER_DEVICE / empty | 0/0 | **PASS.** El intent/tipo fue observado; el artefacto no guarda filas/texto para cotejar cada valor con el resultado SQL. PARTIAL hasta repetir con proyección saneada y esperada. |
| 61 | COMPANY_APPLICATION / results | 2/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 62 | clarify / clarification | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 63 | APPLICATION_USER / results | 6/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 64 | APPLICATION_USER / results | 6/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 65 | APPLICATION_USER / results | 15/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 66 | APPLICATION_USER / results | 6/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 67 | APPLICATION_USER / results | 1/1 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |
| 68 | out_of_scope / message | 0/0 | **PARTIAL.** La expectativa acordada es listar usuarios HINEBA y excluir roles/pantallas; 15 en DB y 15 observados. El artefacto no guarda filas/texto para cotejar cada nombre individual. |

## Dictamen de esta revisión

- 2 casos PASS acotados (35, 60), 6 FAIL demostrados (27, 28, 33, 39, 42, 55) y 60 PARTIAL por falta de contenido relacional persistido o por preparación de secuencia no equivalente a selección/inserción real.
- No se declara que las 68 respuestas tengan contenido correcto. La suite completa confirmó 68 HTTP 200; eso acredita transporte y render, no fidelidad del resultado.
- Las secuencias 04, 40, 41, 43, 44, 46, 48, 58, 59, 61–64 requieren repetición con el flujo real de conversación/selección de fichas: el runner añadió texto como mensajes normales, no hizo clic en el resultado estructurado ni lo insertó desde la caja.
- Caso 65: PO acota el esperado a la lista de usuarios HINEBA; el conteo de 15 coincide con DB. Se excluyen roles/pantallas. Permanece PARTIAL sólo porque la evidencia no guardó filas para validar cada nombre.
- Requiere corrección de Development para listados genéricos, desambiguación contextual de HINEBA como aplicación al preguntar pantallas, y aclaración de homónimos antes de consultar roles. Luego retest focal y suite de regresión.


