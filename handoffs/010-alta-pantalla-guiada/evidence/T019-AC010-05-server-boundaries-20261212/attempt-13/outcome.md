# T019 / AC-010-05 — Title/SortOrder bloqueados por Route, attempt-13

- Preflight SQL oficial y baseline exacto PASS; HINEBA activa única y permisos de cleanup disponibles.
- A-CHAT login 200, `HISTORY_ALLOWED`, ruta `/administracion-accesos`.
- Open, selector, selección de Aplicación y Code38 sintético respondieron HTTP200.
- Route sintética corta (formato `/__qa/spec010/t019/<GUID>`, 51 caracteres), usada solo para alcanzar Title/SortOrder, fue rechazada HTTP400 `INVALID_REQUEST`, `field=null`, mensaje genérico. STATUS HTTP200 conservó PENDING/revision3/currentStep ROUTE, Code presente y Route ausente.
- Title121/120 y SortOrder inválido/entero no se ejecutaron porque el servidor no avanzó a esos pasos.
- No Confirm ni `/chat`. Cancel HTTP200/CANCELLED; OperationId coincidente, ResultScreenId null. Postcheck `POSTCHECK|1|1|0|0|0|0` PASS y archivo privado de correlación eliminado.
- Estado: `BLOCKED_TITLE_SORT_ROUTE_SETUP`; cleanup PASS; runtime image identity `NOT_OBSERVED`.

## Hashes

- `preflight-result.json`: `D5357EEAF59AA13EC583EC78512F4F688A908A4831F07FCA71423828E2FE9D10`.
- `run-title-sort.mjs`: `94D32E09B1E93FA2ED360820F6FC7C98CE7B73FEBE8B12BE03CD150637EF88C0`.
- `result.json`: `68FF6BFAABDA998167AD9EDC1BA748955E20BC45293D360E4D622E9EB5A951E3`.
