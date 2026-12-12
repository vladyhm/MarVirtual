/**
 * T013 r16 network observer. No request bodies, response bodies, cookies or
 * arbitrary headers are read or recorded. Import from the Tester harness.
 */

const API_ROOT = '/api/RAG-MarVirtual';

export const T013_R16_ROUTES = Object.freeze({
  open: Object.freeze({ method: 'POST', path: `${API_ROOT}/guided-conversation/v1/open` }),
  companyView: Object.freeze({ method: 'POST', path: `${API_ROOT}/company-registration/v1/view` }),
  companyCapture: Object.freeze({ method: 'POST', path: `${API_ROOT}/company-registration/v1/capture` }),
  cancel: Object.freeze({ method: 'POST', path: `${API_ROOT}/guided-conversation/v1/cancel` }),
  // Retain exact observers for the separate application-registration feature;
  // they are identified separately and are not counted as company operations.
  applicationView: Object.freeze({ method: 'POST', path: `${API_ROOT}/application-registration/v1/view` }),
  applicationCapture: Object.freeze({ method: 'POST', path: `${API_ROOT}/application-registration/v1/capture` }),
});

const CORRELATION_HEADERS = Object.freeze(['x-correlation-id', 'x-correlationid']);
const OPAQUE_ID = /^[A-Fa-f0-9-]{8,64}$/u;

function routeFor(url) {
  const parsed = new URL(url);
  const path = parsed.pathname;
  return Object.entries(T013_R16_ROUTES).find(([, route]) => route.path === path)?.[0] ?? null;
}

function isAllowedRequest(request, operation) {
  const route = T013_R16_ROUTES[operation];
  return !!route && request.method() === route.method && routeFor(request.url()) === operation;
}

async function correlationId(response) {
  for (const name of CORRELATION_HEADERS) {
    const value = await response.headerValue(name);
    if (typeof value === 'string' && OPAQUE_ID.test(value)) return value;
  }
  return null;
}

export function installT013R16Observers(page) {
  const startedAt = new Map();
  const observed = [];
  const requestListener = (request) => {
    const operation = Object.keys(T013_R16_ROUTES).find((candidate) => isAllowedRequest(request, candidate));
    if (operation) startedAt.set(request, { operation, at: Date.now() });
  };
  const responseListener = async (response) => {
    const request = response.request();
    const start = startedAt.get(request);
    if (!start) return;
    observed.push(Object.freeze({
      operation: start.operation,
      method: request.method(),
      path: T013_R16_ROUTES[start.operation].path,
      status: response.status(),
      durationMs: Math.max(0, Date.now() - start.at),
      correlationId: await correlationId(response),
    }));
    startedAt.delete(request);
  };

  // These listeners are attached synchronously when the observer is created.
  page.on('request', requestListener);
  page.on('response', responseListener);

  return Object.freeze({
    observed,
    listenersInstalled: true,
    waitFor(operation, timeout = 20_000) {
      const route = T013_R16_ROUTES[operation];
      if (!route) throw new Error('T013_R16_OPERATION_NOT_ALLOWLISTED');
      // Caller must create this promise before activating the UI control.
      return page.waitForResponse((response) => isAllowedRequest(response.request(), operation), { timeout });
    },
    async activateAndWait(operation, locator, timeout = 20_000) {
      if (!this.listenersInstalled) throw new Error('T013_R16_LISTENERS_NOT_INSTALLED');
      const responsePromise = this.waitFor(operation, timeout);
      await locator.click();
      const response = await responsePromise;
      // Return only allowlisted metadata. Do not read response body or other headers.
      const request = response.request();
      return Object.freeze({
        operation,
        method: request.method(),
        path: T013_R16_ROUTES[operation].path,
        status: response.status(),
        correlationId: await correlationId(response),
      });
    },
    dispose() {
      page.off('request', requestListener);
      page.off('response', responseListener);
      startedAt.clear();
    },
  });
}
