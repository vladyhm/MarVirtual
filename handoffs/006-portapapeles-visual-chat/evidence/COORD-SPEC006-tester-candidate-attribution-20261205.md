# Coordinación — atribución temporal de QA por candidata

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Tester informa que el smoke API fix23 ocurrió a 18:42:56Z. Los casos 47 y 57 se ejecutaron a 18:43:48Z y 18:44:49Z, respectivamente. Aunque los runners decían fix21, la API no expone digest por petición y el runtime ya se había cambiado a fix23. Por rigor de candidato, sus respuestas funcionales reportadas no se adjudican a fix21 ni se cuentan aún como PASS de fix23; quedan bloqueadas por atribución y se repetirán después del retest T056 focal contra fix23.

Tester confirma que los casos 11/12/13/36/37/38 y 43/44/46 finalizaron antes del smoke fix23, por lo que pueden registrarse separadamente contra fix21, con evidencia y caveat del contador del harness (6/12 ejecutadas vs conteo estático 7/14). Tester inicia el retest focal T056 Angular fix23; después repetirá 47/57 con candidatura confirmada. No se mezclan SHA. T056 global sigue PARTIAL y `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.