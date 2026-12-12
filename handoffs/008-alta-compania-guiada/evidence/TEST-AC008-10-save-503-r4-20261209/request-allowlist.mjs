export function buildPassThroughAllowlist(paths) {
  return new Set([
    `POST ${paths.chat}`, `POST ${paths.view}`, `POST ${paths.capture}`, `POST ${paths.status}`,
    `POST ${paths.reject}`, `POST ${paths.openConversation}`,
    `POST ${paths.logout}`, `POST ${paths.contextClear}`,
  ].map(value => value.toLowerCase()));
}

export function isPassThroughAllowed(allowlist, method, pathname) {
  return allowlist.has(`${String(method).toLowerCase()} ${String(pathname).toLowerCase()}`);
}
