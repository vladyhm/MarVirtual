import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

try {
  const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [] }, async page => {
    return await page.evaluate(() => {
      const host = document.querySelector('app-access-admin-page');
      const debug = globalThis.ng;
      const component = debug?.getComponent?.(host);
      return {
        pageReady: location.pathname === '/administracion-accesos' && !!host,
        angularDebugAvailable: typeof debug?.getComponent === 'function',
        accessAdminComponentAvailable: !!component,
        applicationApiServiceAvailable: !!component?.applicationRegistrationApi,
        applicationFlowAvailable: !!component?.applicationRegistration,
      };
    });
  });
  const ready = result.pageReady && result.angularDebugAvailable && result.accessAdminComponentAvailable &&
    result.applicationApiServiceAvailable && result.applicationFlowAvailable;
  process.stdout.write(`T016_ANGULAR_SERVICE_READY=${ready ? 'true' : 'false'}\n`);
  process.exitCode = ready ? 0 : 4;
} catch {
  process.stderr.write('T016_ANGULAR_SERVICE_READY=unavailable\n');
  process.exitCode = 3;
}

