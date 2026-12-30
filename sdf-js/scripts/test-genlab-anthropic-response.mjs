import { completedTextFromAnthropicResponse } from './genlab-anthropic-response.mjs';

let pass = 0;
let fail = 0;

function ok(cond, msg) {
  if (cond) {
    pass++;
    console.log(`  ✓ ${msg}`);
  } else {
    fail++;
    console.log(`  ✗ ${msg}`);
  }
}

function throws(fn, re, msg) {
  try {
    fn();
    ok(false, msg);
  } catch (e) {
    ok(re.test(String(e.message)), `${msg} (${e.message})`);
  }
}

const valid = completedTextFromAnthropicResponse(
  {
    stop_reason: 'end_turn',
    content: [
      { type: 'thinking', thinking: 'hidden' },
      { type: 'text', text: '```js\nexport default 1;\n```' },
    ],
    usage: { output_tokens: 12 },
  },
  'rewrite r1',
);
ok(valid.includes('export default 1'), 'end_turn response returns text blocks');

throws(
  () =>
    completedTextFromAnthropicResponse(
      {
        stop_reason: 'max_tokens',
        content: [{ type: 'text', text: '```js\nexport default 1;\n```' }],
        usage: { output_tokens: 32000 },
      },
      'rewrite r2',
    ),
  /rewrite r2 incomplete \(stop=max_tokens, out=32000tok\)/,
  'max_tokens response is rejected even when it contains a closed code fence',
);

throws(
  () => completedTextFromAnthropicResponse({ stop_reason: 'refusal', content: [] }, 'rewrite r3'),
  /refusal/,
  'refusal response stays rejected',
);

console.log(`\n${pass}/${pass + fail} tests passed`);
if (fail > 0) process.exit(1);
