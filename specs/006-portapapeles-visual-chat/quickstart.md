# Guía de validación futura — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Estado:** smoke sintético disponible; el runner contractual Preflight/Functional sigue pendiente.

## Prerrequisitos a preparar

El harness sintético actual está integrado en Angular y usa Edge headless,
perfil temporal y datos de prueba. No usa Google, Foundry, SQL real, Mantarraya,
cuenta real ni el perfil del PO. Su smoke demuestra el flujo funcional descrito
abajo, pero no genera el manifiesto, los recortes, la matriz de casos ni el
acuse contractual de CT-006-26. El cotejo visual requiere que Inter cargue y que
se entreguen las referencias comparables; el retest funcional bloquea Google
Fonts y no acredita esa comparación.

## Smoke sintético actualmente ejecutable

Desde `MarVirtualWeb/`:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

El runner selecciona un puerto loopback libre, inicia la configuración Angular
`spec006-harness`, abre Edge headless en perfil temporal, bloquea hosts Google
Fonts, corre nueve checks de recorrido y limpia sus procesos/perfil. Permite
`SPEC006_EDGE_PATH` para indicar el ejecutable y `SPEC006_EVIDENCE_PATH` para
guardar el JSON en una ruta elegida. No cerrar procesos del runner manualmente.

Este comando es una preprueba de funcionalidad, no es el `-Mode Preflight`
contractual que habilita `READY_FOR_QA` ni equivale a correr la matriz completa.

## Contrato del runner

1. **Pendiente T004:** validar raíz/candidato/hash de todos los assets (no sólo index.html), versión
   Angular/navegador, fixture y referencias. Identificar procesos/puerto propios.
2. Construir/servir el build separado `spec006-harness` en
   `http://127.0.0.1:4306/administracion-accesos`, sin modificar Faro normal.
   Si puerto/herramienta está ocupado/ausente, fallar con causa, no cerrar
   procesos ajenos ni elegir otro candidato silenciosamente.
3. Abrir Chromium con perfil temporal aislado y conducir el componente Angular
   real mediante capacidades nativas/CDP. Mocks sólo en bootstrap de pruebas;
   denegar y registrar cualquier solicitud fuera de localhost/activos locales.
4. Resetear datos/contador/estado con el mecanismo del harness; probar recarga y
   navegación auténticas, no limitar limpieza a una llamada manual de reset.
5. `Preflight`: demostrar arranque, identidad sintética con rol, reset, carga de
   lista, selección de una entidad, caja e inserción sin submit. Verificar que
   las referencias son accesibles. Generar acuse separado de la suite completa.
6. `Functional`: ejecutar casos de la matriz con fixtures reiniciadas por caso;
   incluir contadores antes/después y capturas en 1440×900 y 390×844, escala
   100 %. La fase visual no usa fuentes fallback como resultado válido.
7. Exportar `candidate.json`, `preflight.json`, `cases.csv`, `cases.json`, log
   saneado de requests/storage, computed styles y capturas por caso. Registrar
   hashes/rol/productor/fecha-zona. Fallo de runner no es defecto funcional
   probado ni PASS; distinguir casos no ejecutados.
8. Terminar sólo procesos propios y borrar únicamente el perfil temporal cuya
   ruta absoluta se verificó dentro del directorio de pruebas. Conservar reportes.

## Escenario sintético principal

1. Arranque: seis cajas vacías; el fixture de historial existe como antes.
2. Enviar «Dame las aplicaciones que tenemos»; respuesta HINEBA/HINEBAAPP.
3. Seleccionar HINEBA: Aplicaciones ocupada, lista completa y borrador intactos;
   cero solicitudes adicionales.
4. Redactar «¿Qué pantallas tiene », activar caja y cotejar inserción HINEBA;
   no enviar. Editar/enviar explícitamente y recibir ConsultaCatálogo.
5. Seleccionar pantalla, armar la pregunta de roles usando ambos botones;
   preservar exactamente prefijo/sufijo del borrador.
6. Repetir el recorrido para COMPANY/ROLE/USER/DEVICE y los casos negativos.
7. Probar reemplazo/homónimos, salir/regresar, recargar y logout; vaciar sólo
   las seis selecciones. Reabrir historial para acreditar que no fue eliminado.

## Acuse y promoción

Tester anota en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md` su propio
comando, candidato/hash, navegador, reset y evidencia de arranque. Development
no escribe ese acuse por él. Sin esta evidencia independiente no hay
READY_FOR_QA, aunque la build compile o el runner exista. La suite de producto
tiene resultados separados PASS/FAIL/PARTIAL/BLOCKED.

La integración real con API DEV se verifica por el proxy y candidato exactos
después de preparar el entorno de QA autorizado; no requiere navegador/sesión
del PO. Su disponibilidad no puede presentarse como demostración de la suite
aislada ni el mock como comprobación de Mantarraya.
