# Preparación T055 — 2026-12-03 · America/Mexico_City

Responsable de esta comprobación: Coordinator/Development, separado del dictamen Tester.

- Referencia activa descargada por `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182`, sin modificar API: `Q020-active-before-agent/source.tar.gz`, SHA-256 `FEAC58D3224FB6F7CA507A34AB759F79CA0C67C0A04E8378CD4FC466D021F2CD`.
- Comparación de archivos de referencia contra source oficial antes de código: API 117/117 iguales, Utilerias 6/6, AlphaInventory 2/2. No se compararon ni leyeron valores de configuración privada; paquete oficial excluye appsettings/env/secretos.
- Disponibilidad autenticada por el canal operativo restringido: Traer exit 0. Disponibilidad HTTP de `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` y `http://localhost:4200/login`: ambos HTTP 200. Estas comprobaciones no son un PASS funcional.
- Fixture autorizada verificada desde proceso propio: `specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1 -Action Verify`, exit 0: `VERIFY_PASS`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`, resumen sintético `company=1;apps=2;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1`. Sin filas reales, secretos ni cambios SQL. SSMS intacto.
- Empaquetador preparado y parser PowerShell sin errores: `tools/Prepare-Q020Candidate.ps1`. Valida mapeo Docker, archivos/fuentes por hash y ausencia de rutas de configuración/secretos/perfiles. Aún no usado antes de la entrega de Development.
- Smoke por API/proxy preparado en `tools/Invoke-Q020DevSmoke.ps1`; aún no ejecutado contra candidata Q020. Utiliza únicamente cuenta QA autorizada por canal local y conserva token en memoria, logout al terminar, evidencia de marcadores sintéticos/hash de respuesta y contador DEV de transporte.
- Reversión manual recuperable: `../Q020_ROLLBACK_MANUAL.md`; no se ejecutó. Sin fallback semántico directo al modelo en Q020.

T052 PASS por salida del PO aceptada; T053/T054 en implementación. No READY_FOR_QA de Q020 hasta T055/smoke y acuse independiente.
