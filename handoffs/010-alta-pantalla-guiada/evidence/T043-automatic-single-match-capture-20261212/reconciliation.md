# T043 — conciliación de selección automática

Fecha: 2026-12-12 · America/Mexico_City

El primer recibo T043 conservó solo la bandera `requestValueMatchesSearchId=false`, sin el valor de la solicitud. Esa bandera podía reflejar una carrera de observación, pero no permite afirmar ni un mismatch ni que el dato no se capturó; no se clasifica como `NOT_CAPTURED` ni como verificación positiva.

El segundo intento sin clic se concilió por separado en `attempt-02/reconciliation.md`. Allí el helper retuvo el valor solo en memoria y lo comparó después de recibir el resultado del selector; la comparación fue verdadera. La interfaz se cerró con Cancel HTTP 200/CANCELLED y postcheck correlacionado `PASS_FOCAL` (`POSTCHECK|1|1|0|0|0|0`): una operación CANCELLED, ResultScreenId nulo y cero Screen, RoleScreens, conversación o mensajes propios. No hubo `/chat` ni Confirm.

Clasificación del primer intento: `PARTIAL` por limitación del recibo. El comportamiento quedó demostrado por el segundo intento focal. No se hizo otro retest.
