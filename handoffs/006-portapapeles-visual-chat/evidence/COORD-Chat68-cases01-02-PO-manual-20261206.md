# Coordinator — evidencia manual PO casos Chat68 01/02

Fecha reportada: 2026-12-06 · America/Mexico_City.

El PO proporcionó dos veces la misma formulación: `Busca al usuario SPEC006CHAT68QA_VLADY`. En ambas transcripciones el resultado visible identificó la cuenta sintética correspondiente y enumeró seis aplicaciones: ELFARO, HINEBA, REVANNCHA, SPEC006CHAT68QA App A, SPEC006CHAT68QA App B y TURNNO. El fixture aprobado `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql` contiene la cuenta sintética `SPEC006CHAT68QA_VLADY` (USER04) y define sus membresías esperadas sobre `@Apps`.

Límite de esta evidencia manual: la misma formulación fue repetida; no se ejecutó la variante del caso02 `Busca el usuario ...`. No se informó candidata/SHA del navegador, status HTTP, contador Foundry, metadata de referencia USER ni flags de selección/no-envío. Por tanto, este reporte no adjudica PASS ni reemplaza QA independiente.

Siguiente acción: Tester coteja ambas formulaciones exactas en Angular DEV contra la candidata activa fix38 SHA `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`, con preflight propio y expected de identidad + seis aplicaciones del fixture. Sin SQL, Load/Reset, DML ni cambios de fixture.