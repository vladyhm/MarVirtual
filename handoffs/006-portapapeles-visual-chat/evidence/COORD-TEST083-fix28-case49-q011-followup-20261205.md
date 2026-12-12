# Coordinación — TEST-006-083 fix28 y siguiente diagnóstico

**Fecha/zona:** 2026-12-05 · America/Mexico_City. T056 PARTIAL; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Development dejó fix28 activa en DEV (paquete SHA `ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946`, manifest plataforma `sha256:bb7784adbd260a82e5db33c7696025eaaf2e788f621e815e8412dafcf579810a`). Su T072 API fue 30/30 PASS con Foundry=0; esto no sustituye QA.

Tester cerró TEST-006-083 sobre fix28. T073 resultó PASS focal 60/60 conforme al oráculo disponible: intent/dirección/tipo/marker, request sin filtros ocultos, salida equivalente por pares y Foundry=0. El runner no valida cardinalidad ni conjunto completo por relación; cobertura integral de T073 sigue pendiente. Chat68 caso03 y48 PASS focal. Caso49 FAIL: 2 referencias, USER04 presente, USER01 esperado ausente, App A preservada y Foundry=0. Q023-07/11/19: USER refs y fichas/inserciones email-only, IDs y clicks sin request pasan; la evidencia marca discrepancia de presentación, pues answer API contiene displayName sintético sin email mientras la burbuja Angular no muestra username/displayName. No se modifica expected ni se reabren 03/48.

Tester adjudicación saneada `TESTER-fix28-Chat68-T073-adjudication-20261205.json` SHA `0FAEFEC80110F21611AD652C3C9A25D041411C79FAEA4A9C0FADD045021A59FF`; T073 JSON SHA `BDE948D04F32DD7789A33F175E5A81F8014460DD5E686B54D878E8F1D773D9F6`; preflight `7694B57DFD3867A417D94626907C773DC775D0D7675BEEA73B67EB3BE4DBA061`; caso48/49 JSON SHA `AFA3081EF0F5827EB57EF47D3A72DCA16456CE4FE34A1C19C69DE2D5B4C75341` y `B4A5CB566D26867D89977CC74C377392A72D97EDCA1905A8587657FACBE1B103`. Q-011 supplemental hashes constan en TEST_REPORT.

## Siguiente acción

Developer queda asignado únicamente a diagnóstico reproducible de: (1) ausencia de USER01 al cotejar expected USER01+USER04 frente a las dos referencias APPLICATION_USER de fix28, trazando parser/filtros/response mapping con evidencia sintética; (2) diferencia entre answer API y texto mostrado por Angular en Q023-07/11/19, trazando API DTO/serialización y presentación DOM sin cambiar diseño ni la regla email-only. Entregable: root cause por rama, componentes/rutas, evidencia booleana/conteos saneados, regresión propuesta y confirmación si procede o no una corrección. No aplicar parche especulativo, no consultar ni modificar SQL/datos/fixtures, no desplegar otro paquete y no ejecutar QA adicional hasta documentar la causa.

Los PASS de caso03/48 permanecen cerrados focalmente en fix28. Casos39/45/50/56/51/52/22 siguen bloqueados según sus prerequisitos individuales. T056 no se promueve, T073 no es full-set, el SPEC permanece abierto.
