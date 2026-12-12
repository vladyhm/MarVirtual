

## Retest independiente dirigido para cierre — Tester — 2026-12-02

No se ejecutó Analyze ni la suite completa. Tester cotejó `run4/report.json`
y sus capturas, y repitió únicamente el cotejo visual afectado de T028 con
`-VisualOnly`, perfil nuevo y Chrome 158.0.8127.38.

| Caso | Resultado independiente | Evidencia |
|---|---|---|
| T005-32 | PASS | Consulta sin aplicación mostró `SPEC005PQA_APP_A` y descripción del rol, no coincidencias de usuarios. `evidence/angular-browser-tester-20261202-run4/T005-32.png`; SHA-256 `67313627F74CBCA4B1AFCC12024EE1F0F4611475523D1408A7240AA0BFD1C49A`. |
| T005-33 | PASS | «Dame la descripción del ROL User en EL FARO» presentó solo `ELFARO` y su descripción, sin cuentas ni aplicación ajena. `evidence/angular-browser-tester-20261202-run4/T005-33.png`; SHA-256 `3DBF2AAE1F13B14F8B6AA2B48A16D1E2D60828E0CA014B690816076A776400F2`. |
| T028 / T005-22 y T005-31 | PASS | `evidence/t028-tester-20261202-run2/report.json`; `T028-desktop.png` SHA-256 `6D56A6BDDC6EF45FE42EC1EBAA1509A840AF17EFBE3A3EBC6368389482C5AAC`; `T028-narrow.png` SHA-256 `C6F9BD64064ADE9744F6EEDFF30C4F0734EF35B84E0450C139AD0164193B2BB9`; `T028-narrow-end.png` SHA-256 `7BF354EF302138BC9EE2770FD83746DB55047B55E93BE95C58069512932C68A6`. Colores/familias/tamaños/pesos computados coinciden con Plan. Instrument Sans 500/12 px y Wix Madefor Display 600/15 px cargaron en ambas ventanas. Desktop: página 1425/1425, diagrama 1251/1251. Narrow: página 375/375, diagrama 317/920 con scroll interno; orden completo y última tarjeta visibles. |
| T038 reproducibilidad limpia | PARTIAL | Tester confirma run4 y sus PASS; la instalación desde una copia nueva no quedó acreditada porque `npm ci` no pudo resolver `registry.npmjs.org` (`ENOTFOUND`). El fallo inicial de puerto 4305 se conserva en `evidence/angular-browser-tester-20261202-run1/failure.json`; no altera los PASS de run4. |
| T034 / SC-013 | PARTIAL | TestBed 4/4 ya reportado; no se ejecutó el alcance obligatorio Angular→Mantarraya DEV de seis relaciones/directas/seguimientos. Falta candidato autenticado y datos reiniciables accesibles para QA. |
| T043 | BLOCKED | No hay contacto sintético reiniciable ni identidad de QA independiente en DEV; no se consultaron datos reales. |
| Preflight SQL | BLOCKED para la preparación de T043 | SSMS cerrado; `sqlcmd` está instalado, pero el forward `127.0.0.1:11433` no respondió y el almacén autorizado de secretos no está disponible. No se intentó login. El preflight no es un criterio SC autónomo; afecta la preparación/validación del fixture por SQL. |

La configuración anterior de la comprobación de fuentes tenía dos problemas:
el peso implícito 400 no correspondía a Wix Madefor Display en el Plan y el
aislamiento de red anterior impedía confirmar las fuentes remotas. La corrida
actual prueba los pesos usados por los componentes y permite Google Fonts,
bloqueando únicamente `accounts.google.com`; no hubo cambio de estilos.

Dictamen de cierre: T028 se cierra como PASS. T038 conserva PARTIAL por la
instalación limpia; T034 PARTIAL y T043 BLOCKED. No se cumplen aún todos los
criterios obligatorios, así que Tester no recomienda READY_TO_CLOSE.
 
