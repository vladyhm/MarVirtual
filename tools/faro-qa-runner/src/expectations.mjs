const is2xx = (status) => Number.isInteger(status) && status >= 200 && status < 300;

function negativeExpectation(alias, loginStatus, historyStatus, companyConfirmStatus, logoutStatus, myScreensStatus, myScreensCount, uiRoutePath, navigationPaths) {
  const authenticated = is2xx(loginStatus);
  if (!authenticated) return { authentication: 'REJECTED_OR_UNVERIFIED', authorization: 'NOT_EVALUATED', pass: false };
  const chatDenied = historyStatus === 403;
  const companyDenied = companyConfirmStatus === 403;
  const screenListVerifiedEmpty = is2xx(myScreensStatus) && myScreensCount === 0;
  const uiGuardDenied = uiRoutePath === '/login' && navigationPaths.includes('/administracion-accesos') && navigationPaths.at(-1) === '/login';
  const loggedOut = is2xx(logoutStatus);
  const checksPassed = chatDenied && companyDenied && screenListVerifiedEmpty && uiGuardDenied && loggedOut;
  const authorization = checksPassed
    ? 'AUTHENTICATED_CHAT_AND_COMPANY_CONFIRM_DENIED_403'
    : 'AUTHENTICATED_NEGATIVE_EXPECTATION_NOT_PROVEN';
  return { authentication: 'AUTHENTICATED', authorization, pass: checksPassed, alias };
}

export function evaluateExpectation(alias, loginStatus, historyStatus, companyConfirmStatus, logoutStatus,
  contextClearStatus, myScreensStatus, myScreensCount, uiRoutePath, navigationPaths = []) {
  const authenticated = is2xx(loginStatus);
  if (!authenticated) return { authentication: 'REJECTED_OR_UNVERIFIED', authorization: 'NOT_EVALUATED', pass: false };
  if (alias === 'A-CHAT') {
    const historyAllowed = is2xx(historyStatus);
    const screenListValid = is2xx(myScreensStatus) && Number.isInteger(myScreensCount) && myScreensCount > 0;
    const uiReached = uiRoutePath === '/administracion-accesos' && navigationPaths.includes('/administracion-accesos');
    const loggedOut = is2xx(logoutStatus);
    const contextCleared = is2xx(contextClearStatus);
    const pass = historyAllowed && screenListValid && uiReached && loggedOut && contextCleared;
    return {
      authentication: 'AUTHENTICATED',
      authorization: pass ? 'PROTECTED_HISTORY_ALLOWED' : 'POSITIVE_CHAT_EXPECTATION_NOT_PROVEN',
      pass,
    };
  }
  if (alias === 'A-SIN-CHAT') {
    return negativeExpectation(alias, loginStatus, historyStatus, companyConfirmStatus, logoutStatus, myScreensStatus, myScreensCount, uiRoutePath, navigationPaths);
  }
  if (alias === 'A-MFRIOS') {
    return negativeExpectation(alias, loginStatus, historyStatus, companyConfirmStatus, logoutStatus, myScreensStatus, myScreensCount, uiRoutePath, navigationPaths);
  }
  return { authentication: 'AUTHENTICATED', authorization: 'EXPECTATION_UNDEFINED', pass: false };
}
