const publicEndpoints = new Set(['auth-login', 'auth-my-screens', 'auth-refresh', 'auth-logout', 'history-list', 'context-clear', 'company-confirm']);

export function publicEvent(event) {
  return {
    endpoint: publicEndpoints.has(event.endpoint) ? event.endpoint : 'other',
    status: Number.isInteger(event.status) ? event.status : null,
    durationMs: Number.isFinite(event.durationMs) ? Math.max(0, Math.round(event.durationMs)) : null,
  };
}

export function buildResult(input) {
  const verification = input.candidateVerification;
  return {
    schemaVersion: 1,
    runnerVersion: '1.0.0',
    nodeVersion: input.nodeVersion,
    playwrightVersion: input.playwrightVersion,
    spec: input.spec,
    alias: input.alias ?? null,
    candidateSha256: input.candidateSha256,
    candidateUrl: input.candidateUrl,
    mode: input.mode,
    browserVersion: input.browserVersion ?? null,
    stage: input.stage,
    authentication: input.authentication ?? 'NOT_RUN',
    access: input.access ?? 'NOT_RUN',
    authorization: input.authorization ?? 'NOT_EVALUATED',
    ui: input.ui ? {
      routePath: ['/login', '/administracion-accesos'].includes(input.ui.routePath) ? input.ui.routePath : null,
      navigationPaths: (input.ui.navigationPaths ?? []).filter((path) => ['/login', '/administracion-accesos'].includes(path)).slice(-5),
      myScreensStatus: Number.isInteger(input.ui.myScreensStatus) ? input.ui.myScreensStatus : null,
      myScreensCount: Number.isInteger(input.ui.myScreensCount) ? Math.max(0, input.ui.myScreensCount) : null,
    } : null,
    authorizationChecks: input.authorizationChecks ? {
      historyStatus: Number.isInteger(input.authorizationChecks.historyStatus) ? input.authorizationChecks.historyStatus : null,
      companyConfirmStatus: Number.isInteger(input.authorizationChecks.companyConfirmStatus) ? input.authorizationChecks.companyConfirmStatus : null,
    } : null,
    cleanup: input.cleanup ? {
      contextClearStatus: Number.isInteger(input.cleanup.contextClearStatus) ? input.cleanup.contextClearStatus : null,
      logoutStatus: Number.isInteger(input.cleanup.logoutStatus) ? input.cleanup.logoutStatus : null,
      browserContextClosed: Boolean(input.cleanup.browserContextClosed),
    } : null,
    events: (input.events ?? []).map(publicEvent),
    candidateVerification: verification ? {
      manifestSha256: verification.manifestSha256,
      artifactSha256: verification.artifactSha256,
      sourceFilesVerified: verification.sourceFilesVerified,
    } : null,
    runtimeScripts: (input.runtimeScripts ?? []).map((script) => ({ path: script.path, sha256: script.sha256 })),
    externalScriptsBlocked: Number(input.externalScriptsBlocked ?? 0),
    blockedRequests: Number(input.blockedRequests ?? 0),
    outcome: input.outcome,
    code: input.code ?? null,
    completedAt: new Date().toISOString(),
  };
}
