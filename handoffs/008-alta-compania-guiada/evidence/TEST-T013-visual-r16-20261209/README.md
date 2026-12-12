# T013 visual r16 — observadores de red

Este runner reemplaza el allowlist obsoleto sin abrir, consultar ni reutilizar
artefactos de r15. Solo contiene observadores para que Tester los importe en su
propio proceso antes de iniciar el flujo visual. No inicia navegador, login,
HTTP ni operaciones de producto por sí mismo.

## Rutas cotejadas en fuente

En el flujo de Compañía, `AccessAdminPage.startCompanyRegistration()` abre el
hilo temporal mediante `POST /api/RAG-MarVirtual/guided-conversation/v1/open`;
`CompanyRegistrationFlow` continúa con el cliente de compañía y sus rutas
`POST /api/RAG-MarVirtual/company-registration/v1/view` y
`POST /api/RAG-MarVirtual/company-registration/v1/capture`; Cancelar usa
`POST /api/RAG-MarVirtual/guided-conversation/v1/cancel`. El runner conserva
también rutas `application-registration` exactas bajo nombres separados para
no confundir el flujo distinto de alta de Aplicación con el de Compañía.

## Orden obligatorio al integrar en el harness de Tester

1. Crear el contexto/página QA propia conforme al runbook.
2. Llamar `installT013R16Observers(page)` inmediatamente después de crear la
   página y antes de iniciar cualquier flujo.
3. Usar `observer.activateAndWait(operation, locator)` para cada botón que
   dispare una operación observada. La función arma `waitForResponse` antes del
   clic.
4. Guardar únicamente el objeto saneado devuelto y, si corresponde, el resumen
   de `observer.observed`. No guardar HAR, cuerpos, cookies ni headers completos.
5. Llamar `observer.dispose()` al finalizar el caso.

El runner captura método, ruta allowlisted, estado, duración y un ID de
correlación solo si coincide con el patrón opaco permitido. No lee cuerpos de
solicitud/respuesta ni serializa headers no allowlisted.

## Verificación offline

Desde la raíz del proyecto:

```powershell
node --check handoffs/008-alta-compania-guiada/evidence/TEST-T013-visual-r16-20261209/runner.mjs
node --test handoffs/008-alta-compania-guiada/evidence/TEST-T013-visual-r16-20261209/runner.test.mjs
```

Estas pruebas usan un objeto de página sintético y no realizan acciones de UI,
login, llamadas HTTP ni interacción con DEV.
