# Corrección focal del manifiesto protegido AC17

Fecha de comprobación focal: `2026-12-08T01:33:02.1912050-06:00` (America/Mexico_City). Developer `developer_spec007_fixture`. Cambia solo el wrapper y sus documentos propios; no ejecución DEV, SECRET, SQL, API, poda ni infraestructura. No se repiten las 10 pruebas del core intacto.

Tester detectó que el wrapper 651A fijaba Run396 y exigía que su conversación fuera la más reciente. El nuevo fixture de recuperación ya había sido utilizado, de modo que la condición podía bloquear incorrectamente el preflight aunque el basal fuera correcto.

## Cambio y conservación

Fuente actual `specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1`, SHA `1EC4D3E60A0FE9A3EFCC169B88DA177E4EA17E1E35ABEC5A82E2A75192FDAF1E`. Añade ProtectedManifestPath, con default histórico sin cambios. La ruta debe resolver dentro de evidence007, ser un JSON existente y declarar SchemaVersion1, Spec007, StateRESET, destino/principal lógico DEV, IDs no vacíos, aplicación ELFARO y digest esperado. Después se acredita el propietario contra A-CHAT resuelto mediante el lector autorizado y SQL, antes de usar esa conversación. El core conserva la condición real de conversación más reciente.

Para Verify/Reset, la conversación del manifiesto protegido elegido debe coincidir con la ancla grabada en el manifiesto de carrera. Se debe pasar la misma ruta en las cuatro etapas. No se modifica el archivo protegido.

El wrapper previo se conserva en `Invoke-Spec007DevRace.before-protected-manifest-20261208.ps1`, SHA `651A451F9DC29AD6A0518DC74ED62F1AD20C62C6408B9CE0297BBD62C8055E4D`. Core sigue `BE9F42B08C2D83D7F607F1D9069979662E62D491514FFB2B969B30FB6EC77DCF`, con copia previa en el freeze original. No se sobrescribe Run396.

## Pruebas focales

Parser: cero errores. SyntheticSelfTest PS5.1 PASS de seis comprobaciones: elige el manifiesto sintético actual con conversación distinta, conserva intacto el anterior sintético y rechaza LOADED, destino incorrecto, app incorrecta y ruta fuera del alcance. Los IDs ficticios solo se guardan dentro de una carpeta propia de selftest; no son cuentas ni conversaciones creadas en DEV.

Primer intento del selftest: FAIL al componer una ruta absoluta con Join-Path. Fuente del intento conservada en `Invoke-Spec007DevRace.anchor-attempt1-20261208.ps1`, SHA `ED5AA73B96364AAC5312087264A1A4866AD5C31F004347215C15EDC8FE018969`; referencia tool `698f0c`. Se corrigió la resolución para rutas relativas o absolutas manteniendo el límite evidence007. Retest focal PASS en tool `0b4ded`; sin SQL/API/SECRET en ambos intentos. La acreditación real de owner y edad del historial sigue pendiente de Preflight DEV por Tester.

## Salida de historial aclarada

Se reemplaza RetainedQaHistories por `ManifestConversationCount` con `ConversationCountSource=MANIFEST_ONLY`. Ese número no afirma haber leído cuántos históricos siguen en DB. `HistoryPreservationChecked` solo es verdadero tras Reset normal sin error. `ResetPendingRecovery=true` mantiene esa comprobación falsa, porque esa recuperación solo acredita objetos ausentes y basal; no compara otra vez el historial. No se cambió la lógica del core para maquillar esa limitación.

## Comando vigente para revisión y GO

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1 -Mode Preflight -ManifestPath handoffs/007-alta-compania-chat/evidence/TEST-AC17-dev-20261208/manifest.json -ProtectedManifestPath handoffs/007-alta-compania-chat/evidence/TEST-live-recovery-20261208/fixture-manifest.json
```

Tras revisión, preflight y GO exclusivo, Run usa las mismas rutas más ExecutionWindowGranted. Verify/Reset también conservan ProtectedManifestPath; Reset requiere el switch. El manifiesto de recuperación señalado es la ancla comunicada por Coordinator, no fue consultado ni escrito en esta preparación. El helper se detendrá si ya no es la conversación más reciente o si hay otro fixture vivo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar corrección | Tester | Fuente/hash y seis pruebas focales entregados | Confirmar parámetro, owner y etiquetas de salida |
| Preflight y GO real | Coordinator / Tester | Sin ejecución DEV en esta entrega | Usar ancla recovery vigente y ruta de carrera nueva bajo exclusividad |
| Ejecutar carrera | Tester | Solo tras revisión/GO | Mantener la misma ancla en Run/Verify/Reset y distinguir evidencia del historial |
