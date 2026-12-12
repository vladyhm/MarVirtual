const safeWaitError = error => {
  const message = String(error?.message ?? '').toLowerCase();
  return message.includes('timeout') ? 'WAIT_TIMEOUT' : 'WAIT_FAILED';
};

/** Installs the rejection handler synchronously, so parallel waiters cannot
 * become unhandled while the runner awaits a different operation. */
export function waitForPostResponseSafely(page, expectedPath, timeout = 20000) {
  const path = expectedPath.toLowerCase();
  let pending;
  try {
    pending = page.waitForResponse(response => {
      const request = response.request();
      let actualPath = '';
      try { actualPath = new URL(request.url()).pathname.toLowerCase(); } catch {}
      return request.method().toUpperCase() === 'POST' && actualPath === path;
    }, { timeout });
  } catch (error) {
    return Promise.resolve({ response: null, error: safeWaitError(error) });
  }
  return Promise.resolve(pending).then(
    response => ({ response, error: null }),
    error => ({ response: null, error: safeWaitError(error) }),
  );
}

export function classifyRunnerError(error) {
  return safeWaitError(error);
}
