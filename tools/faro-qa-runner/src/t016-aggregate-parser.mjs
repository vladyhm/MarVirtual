const markerPattern = /^T016_LIFECYCLE_COUNTS\|LIFECYCLE=(\d+)\|CONVERSATIONS=(\d+)\|MESSAGES=(\d+)\|VIEWS=(\d+)\|OPERATIONS=(\d+)\|APPLICATIONS=(\d+)$/;

export function parseAggregateMarker(line) {
  if (typeof line !== 'string') return null;
  const match = line.match(markerPattern);
  if (!match) return null;
  const [, lifecycle, conversations, messages, views, operations, applications] = match;
  const values = [lifecycle, conversations, messages, views, operations, applications].map(Number);
  if (!values.every(Number.isSafeInteger)) return null;
  return {
    lifecycle: values[0],
    conversations: values[1],
    messages: values[2],
    views: values[3],
    operations: values[4],
    applicationsByPrefix: values[5],
  };
}
