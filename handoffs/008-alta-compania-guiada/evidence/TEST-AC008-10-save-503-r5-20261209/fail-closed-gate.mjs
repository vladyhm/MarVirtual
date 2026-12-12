export function createUnexpectedApiGate() {
  let blockedCount = 0;
  let resolveBlocked;
  const firstBlocked = new Promise(resolve => { resolveBlocked = resolve; });
  return {
    firstBlocked,
    blockedCount: () => blockedCount,
    record(event) {
      blockedCount += 1;
      if (blockedCount === 1) resolveBlocked(event);
      return blockedCount;
    },
  };
}

export async function waitUnlessUnexpectedApi(operation, blockedPromise) {
  const completed = Promise.resolve(operation).then(
    value => ({ kind: 'completed', value }),
    error => ({ kind: 'failed', error }),
  );
  const outcome = await Promise.race([
    completed,
    blockedPromise.then(event => ({ kind: 'blocked', event })),
  ]);
  if (outcome.kind === 'blocked') return { stopped: true, event: outcome.event };
  if (outcome.kind === 'failed') throw outcome.error;
  return { stopped: false, value: outcome.value };
}
