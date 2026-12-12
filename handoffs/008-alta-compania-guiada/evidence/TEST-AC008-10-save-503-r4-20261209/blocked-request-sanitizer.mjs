const knownApiPaths = new Set([
  '/api/auth/login/google/challenge',
  '/api/auth/login/google',
  '/api/auth/refresh',
  '/api/auth/my-screens',
  '/api/auth/logout',
  '/api/rag-marvirtual/conversations/list',
  '/api/rag-marvirtual/conversations/open',
  '/api/rag-marvirtual/chat',
  '/api/rag-marvirtual/context/clear',
  '/api/rag-marvirtual/company-registration/v1/view',
  '/api/rag-marvirtual/company-registration/v1/capture',
  '/api/rag-marvirtual/company-registration/v1/status',
  '/api/rag-marvirtual/company-registration/v1/confirm',
  '/api/rag-marvirtual/company-registration/v1/reject',
  '/api/rag-marvirtual/guided-conversation/v1/open',
  '/api/rag-marvirtual/guided-conversation/v1/cancel',
  '/api/rag-marvirtual/application-registration/v1/view',
  '/api/rag-marvirtual/application-registration/v1/capture',
  '/api/rag-marvirtual/application-registration/v1/status',
  '/api/rag-marvirtual/application-registration/v1/confirm',
]);

const safeMethods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);

/** Accepts a URL only to extract pathname; query/fragment/userinfo are discarded. */
export function sanitizeBlockedRequest(method, rawUrl, reason) {
  let pathname = '';
  try { pathname = new URL(rawUrl).pathname.toLowerCase(); } catch {}
  const safeMethod = safeMethods.has(String(method).toUpperCase()) ? String(method).toUpperCase() : 'OTHER';
  const path = knownApiPaths.has(pathname) ? pathname : 'UNCLASSIFIED_API_PATH';
  const safeReason = reason === 'ORIGIN_MISMATCH' ? reason : 'NOT_ALLOWLISTED';
  return { method: safeMethod, path, reason: safeReason };
}

/** Bounded aggregation avoids retaining arbitrary request volume in a report. */
export function recordBlockedRequest(target, method, rawUrl, reason, maxEntries = 24) {
  const record = sanitizeBlockedRequest(method, rawUrl, reason);
  const key = `${record.method} ${record.path} ${record.reason}`;
  const previous = target.find(item => item.key === key);
  if (previous) { previous.count += 1; return; }
  if (target.length < maxEntries) target.push({ key, ...record, count: 1 });
}
