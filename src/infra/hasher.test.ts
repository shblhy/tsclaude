/**
 * Hasher 测试
 *
 * 运行: npx tsx src/infra/hasher.test.ts
 */

import { Hasher } from './hasher.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testMd5() {
  const hash = Hasher.md5('hello');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 32, 'should return 32 char hash');
  assert(hash === '5d41402abc4b2a76b9719d911017c592', 'should match expected hash');

  console.log('✓ testMd5');
}

function testSha1() {
  const hash = Hasher.sha1('hello');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 40, 'should return 40 char hash');

  console.log('✓ testSha1');
}

function testSha256() {
  const hash = Hasher.sha256('hello');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 64, 'should return 64 char hash');

  console.log('✓ testSha256');
}

function testSha512() {
  const hash = Hasher.sha512('hello');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 128, 'should return 128 char hash');

  console.log('✓ testSha512');
}

function testHmac() {
  const hash = Hasher.hmac('hello', 'secret');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 64, 'should return 64 char hash for sha256');

  console.log('✓ testHmac');
}

function testHash() {
  const hash = Hasher.hash('hello');
  
  assert(typeof hash === 'string', 'should return string');
  assert(hash.length === 64, 'should default to sha256');

  console.log('✓ testHash');
}

function testConsistency() {
  const hash1 = Hasher.sha256('test');
  const hash2 = Hasher.sha256('test');
  
  assert(hash1 === hash2, 'should produce consistent hashes');

  console.log('✓ testConsistency');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testMd5();
    testSha1();
    testSha256();
    testSha512();
    testHmac();
    testHash();
    testConsistency();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
