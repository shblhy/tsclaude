/**
 * Path 测试
 *
 * 运行: npx tsx src/tools/path.test.ts
 */

import { Path } from './path.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testJoin() {
  const path = new Path();

  const result = path.join('a', 'b', 'c');
  assert(result.includes('a'), 'should include first part');
  assert(result.includes('b'), 'should include second part');
  assert(result.includes('c'), 'should include third part');

  console.log('✓ testJoin');
}

function testResolve() {
  const path = new Path();

  const result = path.resolve('test.txt');
  assert(result.startsWith('/'), 'should return absolute path');
  assert(result.includes('test.txt'), 'should include filename');

  console.log('✓ testResolve');
}

function testBasename() {
  const path = new Path();

  assert(path.basename('/path/to/file.txt') === 'file.txt', 'should extract basename');
  assert(path.basename('/path/to/file.txt', '.txt') === 'file', 'should remove extension');

  console.log('✓ testBasename');
}

function testDirname() {
  const path = new Path();

  const result = path.dirname('/path/to/file.txt');
  assert(result === '/path/to', 'should extract directory');

  console.log('✓ testDirname');
}

function testExtname() {
  const path = new Path();

  assert(path.extname('file.txt') === '.txt', 'should extract extension');
  assert(path.extname('file.tar.gz') === '.gz', 'should extract last extension');
  assert(path.extname('file') === '', 'should return empty for no extension');

  console.log('✓ testExtname');
}

function testIsAbsolute() {
  const path = new Path();

  assert(path.isAbsolute('/path/to/file') === true, 'should detect absolute path');
  assert(path.isAbsolute('relative/path') === false, 'should detect relative path');

  console.log('✓ testIsAbsolute');
}

function testNormalize() {
  const path = new Path();

  const result = path.normalize('/path//to/../file.txt');
  assert(!result.includes('//'), 'should remove double slashes');
  assert(!result.includes('..'), 'should resolve parent references');

  console.log('✓ testNormalize');
}

function testRelative() {
  const path = new Path();

  const result = path.relative('/path/to', '/path/to/file.txt');
  assert(result === 'file.txt', 'should compute relative path');

  console.log('✓ testRelative');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testJoin();
    testResolve();
    testBasename();
    testDirname();
    testExtname();
    testIsAbsolute();
    testNormalize();
    testRelative();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
