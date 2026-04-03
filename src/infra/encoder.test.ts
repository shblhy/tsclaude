/**
 * Encoder 测试
 *
 * 运行: npx tsx src/infra/encoder.test.ts
 */

import { Encoder } from './encoder.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBase64() {
  const encoded = Encoder.base64('hello');
  const decoded = Encoder.base64Decode(encoded);

  assert(encoded === 'aGVsbG8=', 'should encode to base64');
  assert(decoded === 'hello', 'should decode from base64');

  console.log('✓ testBase64');
}

function testHex() {
  const encoded = Encoder.hex('hello');
  const decoded = Encoder.hexDecode(encoded);

  assert(encoded === '68656c6c6f', 'should encode to hex');
  assert(decoded === 'hello', 'should decode from hex');

  console.log('✓ testHex');
}

function testUrl() {
  const encoded = Encoder.url('hello world');
  const decoded = Encoder.urlDecode(encoded);

  assert(encoded === 'hello%20world', 'should encode URL');
  assert(decoded === 'hello world', 'should decode URL');

  console.log('✓ testUrl');
}

function testHtml() {
  const encoded = Encoder.html('<div>"test"</div>');
  const decoded = Encoder.htmlDecode(encoded);

  assert(encoded === '&lt;div&gt;&quot;test&quot;&lt;/div&gt;', 'should encode HTML');
  assert(decoded === '<div>"test"</div>', 'should decode HTML');

  console.log('✓ testHtml');
}

function testSpecialChars() {
  const str = '&<>"\'';
  const encoded = Encoder.html(str);
  const decoded = Encoder.htmlDecode(encoded);

  assert(decoded === str, 'should handle special chars');

  console.log('✓ testSpecialChars');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBase64();
    testHex();
    testUrl();
    testHtml();
    testSpecialChars();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
