# T019 / AC-010-05 — preparación Route199 detenida por guard local

- El helper copiado de attempt-10 conservó incorrectamente el requisito `route199.length === 200`.
- La ruta construida sí era de 199 caracteres ASCII, pero el guard la rechazó como `ROUTE_FIXTURE_INVALID` antes del preflight/baseline.
- No hubo login, Open, Capture, Cancel, consulta de negocio ni operación creada.
- Se corrigió el guard a longitud 199 en un helper aislado nuevo; la ejecución funcional quedó en attempt-12.

## Hashes

- Helper attempt-11 SHA-256 `5E31FC3C9CB6D4C005E4923D8AA66BDC2A1B96126E4D7F93EA156DA183663BB0`.
- `result.json` SHA-256 `3F408217C066AA054F64096F7C68BF30A9D5DA7AC82C03A507DF9D625F7208A9`.
