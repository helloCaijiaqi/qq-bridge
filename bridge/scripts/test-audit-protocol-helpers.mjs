import assert from 'node:assert/strict';
import { splitForQQ } from '../src/chat/md-to-plain.js';
import { formatForwardResponse } from '../src/chat/forward.js';

let failed = 0;
function test(name, fn) {
  try { fn(); console.log(`PASS ${name}`); }
  catch (error) { failed += 1; console.error(`FAIL ${name}: ${error.message}`); }
}
test('QQ newline splitting respects the stated per-message limit', () => {
  const text = 'abc\ndef\nghi';
  const parts = splitForQQ(text, 3);
  assert.equal(parts.join(''), text);
  assert.ok(parts.every((part) => part.length <= 3));
});
test('single-segment forwarded messages retain media and nested forward metadata', () => {
  const result = formatForwardResponse({ messages: [
    { message: { type: 'image', data: { url: 'https://example.invalid/image.png' } } },
    { content: { type: 'forward', data: { id: 'nested-id' } } },
  ] });
  assert.equal(result.messages[0].media.length, 1);
  assert.deepEqual(result.messages[1].nestedForwardIds, ['nested-id']);
});
process.exitCode = failed ? 1 : 0;
