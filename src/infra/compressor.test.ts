/**
 * Compressor 测试
 *
 * 运行: npx tsx src/infra/compressor.test.ts
 */

import { Compressor } from './compressor.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testCompress() {
  const data = 'hello world'.repeat(100);
  const compressed = await Compressor.compress(data);

  assert(compressed instanceof Buffer, 'should return Buffer');
  assert(compressed.length < data.length, 'should compress data');

  console.log('✓ testCompress');
}

async function testDecompress() {
  const data = 'hello world';
  const compressed = await Compressor.compress(data);
  const decompressed = await Compressor.decompress(compressed);

  assert(decompressed === data, 'should decompress to original data');

  console.log('✓ testDecompress');
}

async function testGzip() {
  const data = 'test data';
  const compressed = await Compressor.gzip(data);
  const decompressed = await Compressor.gunzip(compressed);

  assert(decompressed === data, 'should gzip and gunzip correctly');

  console.log('✓ testGzip');
}

async function testDeflate() {
  const data = 'test data';
  const compressed = await Compressor.deflate(data);
  const decompressed = await Compressor.inflate(compressed);

  assert(decompressed === data, 'should deflate and inflate correctly');

  console.log('✓ testDeflate');
}

async function testLargeData() {
  const data = 'a'.repeat(10000);
  const compressed = await Compressor.compress(data);
  const decompressed = await Compressor.decompress(compressed);

  assert(decompressed === data, 'should handle large data');
  assert(compressed.length < data.length, 'should compress large data');

  console.log('✓ testLargeData');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testCompress();
    await testDecompress();
    await testGzip();
    await testDeflate();
    await testLargeData();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
