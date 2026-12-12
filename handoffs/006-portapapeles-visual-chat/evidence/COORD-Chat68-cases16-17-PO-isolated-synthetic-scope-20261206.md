# Decisión PO — casos Chat68 16–17 — 2026-12-06

El PO autoriza preparar, antes de las pruebas, un entorno DEV aislado con dos roles sintéticos llamados exactamente `User`: uno asociado a `ELFARO` y otro a una aplicación distinta. Sus descripciones deben ser distintas y quedar documentadas como expected antes del QA.

Para el caso16, Tester comprobará que la consulta sin aplicación distingue ambos roles o solicita elegir la aplicación. Para el caso17, probará las variantes «en EL FARO» y «en ELFARO» y verificará que ambas devuelvan únicamente la descripción documentada del rol `User` en `ELFARO`.

Límites expresos: no crear o sustituir `User` por `Admin`; no modificar producción, datos compartidos, fixture compartido ni asignaciones de permisos. Development debe acreditar el aislamiento del entorno, describir las dos filas sintéticas y el método de preparación/reversión antes del handoff a Tester. Si no hay un entorno realmente aislado disponible, detenerse antes de escribir y reportar el requisito técnico exacto.

El registro manual previo de no coincidencias se conserva como antecedente, no como defecto confirmado ni como PASS. La regresión local 1/1 no satisface QA. Cada dictamen Tester debe indicar candidata/SHA; si aparece un fallo con ambos roles y descripciones confirmados, Development corrige solo la causa confirmada y Tester valida de forma independiente la candidata resultante.
