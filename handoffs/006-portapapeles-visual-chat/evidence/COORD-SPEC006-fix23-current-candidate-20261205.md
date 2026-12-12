# Coordinación — candidata vigente fix23

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Mantarraya DEV permanece en fix23/pin v5, paquete SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, image manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`; runbook/Estado confirmó Swagger. Rollback manual a fix21/pin5 SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`.

T056: smoke API PASS y TEST-006-065 focal Angular PASS (natural no-match). No es PASS global: Tester valida las ramas Q020 restantes que se puedan probar con agente v5 real y el catálogo estable sobre esta candidata; los casos no inducibles quedan BLOCKED con requisito. Caso47 tiene retest fix23 PASS; caso57 se repite por metadata incompleta. Developer trabaja en paralelo el guard HTTP aislado (auth en memoria, repo spy/counter cero). T056 PARTIAL; QA/cierre NO.