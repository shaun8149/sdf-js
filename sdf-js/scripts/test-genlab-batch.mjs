#!/usr/bin/env node
import assert from 'node:assert/strict';

import { isCompleteStopReason, splitResponse } from './genlab-batch.mjs';

{
  const { code, note } = splitResponse('before\n```js\nconst ok = true;\n```\nafter');
  assert.equal(code, 'const ok = true;\n');
  assert.equal(note, 'before\n\nafter');
}

{
  const { code, note } = splitResponse('no fenced code');
  assert.equal(code, null);
  assert.equal(note, 'no fenced code');
}

assert.equal(isCompleteStopReason('end_turn'), true);

for (const stopReason of [
  'max_tokens',
  'model_context_window_exceeded',
  'stop_sequence',
  'tool_use',
]) {
  assert.equal(
    isCompleteStopReason(stopReason),
    false,
    `${stopReason} must not be logged as a successful generated module`,
  );
}

console.log('genlab-batch response parsing ok');
