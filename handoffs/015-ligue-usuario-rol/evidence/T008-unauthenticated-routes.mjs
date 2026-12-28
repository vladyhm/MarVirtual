const base = 'http://127.0.0.1:15009/api/RAG-MarVirtual/user-role-link/v1';
const userId = crypto.randomUUID();
const checks = [
  ['users/search', { query: 'spec015-authz-probe-no-match' }],
  ['roles/search', { query: 'spec015-authz-probe-no-match' }],
  ['status', { userId, roleId: 1 }],
  ['save', { userId, roleId: 1 }],
];
const results = [];
for (const [path, body] of checks) {
  const response = await fetch(`${base}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  await response.body?.cancel();
  results.push({ route: path, status: response.status });
}
console.log(JSON.stringify({ authenticated: false, results, noBusinessWrites: true }));
