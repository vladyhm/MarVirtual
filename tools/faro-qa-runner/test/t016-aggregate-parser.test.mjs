import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAggregateMarker } from '../src/t016-aggregate-parser.mjs';

test('T016 parser accepts the exact zero-count aggregate and returns six integers', () => {
  assert.deepEqual(
    parseAggregateMarker('T016_LIFECYCLE_COUNTS|LIFECYCLE=0|CONVERSATIONS=0|MESSAGES=0|VIEWS=0|OPERATIONS=0|APPLICATIONS=0'),
    { lifecycle: 0, conversations: 0, messages: 0, views: 0, operations: 0, applicationsByPrefix: 0 },
  );
});

test('T016 parser returns numeric counts and rejects extra or missing labels', () => {
  assert.deepEqual(
    parseAggregateMarker('T016_LIFECYCLE_COUNTS|LIFECYCLE=1|CONVERSATIONS=2|MESSAGES=3|VIEWS=4|OPERATIONS=5|APPLICATIONS=6'),
    { lifecycle: 1, conversations: 2, messages: 3, views: 4, operations: 5, applicationsByPrefix: 6 },
  );
  assert.equal(parseAggregateMarker('T016_LIFECYCLE_COUNTS|LIFECYCLE=0|CONVERSATIONS=0|MESSAGES=0|VIEWS=0|OPERATIONS=0|APPLICATIONS=0|EXTRA=0'), null);
  assert.equal(parseAggregateMarker('T016_LIFECYCLE_COUNTS|LIFECYCLE=0|CONVERSATIONS=0|MESSAGES=0|VIEWS=0|OPERATIONS=0'), null);
});
