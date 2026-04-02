/**
 * Crypto 测试
 *
 * 运行: npx tsx src/services/crypto.test.ts
 */

import { Crypto } from './crypto.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testHash() {
  const crypto = new Crypto();

  const hash1 = crypto.hash('hello');
  const hash2 = crypto.hash('hello');
  const hash3 = crypto.hash('world');

  assert(hash1 === hash2, 'should produce same hash for same input');
  assert(hash1 !== hash3, 'should produce different hash for different input');
  assert(typeof hash1 === 'string', 'should return string');

  console.log('✓ testHash');
}

function testRandomString() {
  const crypto = new Crypto();

  const str1 = crypto.randomString(16);
  const str2 = crypto.randomString(16);

  assert(str1.length === 16, 'should generate string of correct length');
  assert(str2.length === 16, 'should generate string of correct length');
  assert(str1 !== str2, 'should generate different strings');

  console.log('✓ testRandomString');
}

function testRandomBytes() {
  const crypto = new Crypto();

  const bytes1 = crypto.randomBytes(16);
  const bytes2 = crypto.randomBytes(16);

  assert(bytes1.length === 16, 'should generate bytes of correct length');
  assert(bytes2.length === 16, 'should generate bytes of correct length');
  assert(bytes1 !== bytes2, 'should generate different bytes');

  console.log('✓ testRandomBytes');
}

function testUuid() {
  const crypto = new Crypto();

  const uuid1 = crypto.uuid();
  const uuid2 = crypto.uuid();

  assert(typeof uuid1 === 'string', 'should return string');
  assert(uuid1.length === 36, 'should have correct length');
  assert(uuid1.includes('-'), 'should contain dashes');
  assert(uuid1 !== uuid2, 'should generate different UUIDs');

  console.log('✓ testUuid');
}

function testBase64() {
  const crypto = new Crypto();

  const text = 'hello world';
  const encoded = crypto.base64Encode(text);
  const decoded = crypto.base64Decode(encoded);

  assert(encoded !== text, 'should encode to different string');
  assert(decoded === text, 'should decode back to original');

  console.log('✓ testBase64');
}

function testHmac() {
  const crypto = new Crypto();

  const message = 'hello';
  const secret = 'secret-key';

  const hmac1 = crypto.hmac(message, secret);
  const hmac2 = crypto.hmac(message, secret);
  const hmac3 = crypto.hmac(message, 'different-key');

  assert(hmac1 === hmac2, 'should produce same HMAC for same inputs');
  assert(hmac1 !== hmac3, 'should produce different HMAC for different key');

  console.log('✓ testHmac');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testHash();
    testRandomString();
    testRandomBytes();
    testUuid();
    testBase64();
    testHmac();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
