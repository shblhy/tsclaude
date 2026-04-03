/**
 * FilePathBoundaryChecker 测试
 *
 * 运行: npx tsx src/services/file_path_boundary_checker.test.ts
 */

import { FilePathBoundaryChecker } from './file_path_boundary_checker.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testAllowedPathInsideRoot() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const result = checker.check('/project/src/main.ts');
  assert(result.allowed, 'path inside root should be allowed');
  console.log('✓ testAllowedPathInsideRoot');
}

function testDeniedPathOutsideRoot() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const result = checker.check('/etc/passwd');
  assert(!result.allowed, 'path outside root should be denied');
  assert(result.reason !== undefined, 'should provide deny reason');
  console.log('✓ testDeniedPathOutsideRoot');
}

function testTraversalAttack() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  // Resolved: /project/../etc/passwd → /etc/passwd
  const result = checker.check('/project/../etc/passwd');
  assert(!result.allowed, 'path traversal should be denied');
  assertEqual(result.reason, 'path_traversal', 'reason should be path_traversal');
  console.log('✓ testTraversalAttack');
}

function testRootPathItself() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const result = checker.check('/project');
  assert(result.allowed, 'root dir itself should be allowed');
  console.log('✓ testRootPathItself');
}

function testTrailingSlashNormalization() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project/' });
  const result = checker.check('/project/src/file.ts');
  assert(result.allowed, 'should handle trailing slash in rootDir');
  console.log('✓ testTrailingSlashNormalization');
}

function testAllowListOverride() {
  const checker = new FilePathBoundaryChecker({
    rootDir: '/project',
    allowList: ['/tmp/claude-output'],
  });
  const result = checker.check('/tmp/claude-output/result.txt');
  assert(result.allowed, 'allowList path should be allowed');
  console.log('✓ testAllowListOverride');
}

function testDenyListBlock() {
  const checker = new FilePathBoundaryChecker({
    rootDir: '/project',
    denyList: ['/project/secrets'],
  });
  const result = checker.check('/project/secrets/key.pem');
  assert(!result.allowed, 'denyList path should be denied');
  assertEqual(result.reason, 'deny_list', 'reason should be deny_list');
  console.log('✓ testDenyListBlock');
}

function testNestedTraversalDotDot() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const result = checker.check('/project/src/../../etc/shadow');
  assert(!result.allowed, 'nested traversal should be denied');
  console.log('✓ testNestedTraversalDotDot');
}

function testBulkCheck() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const results = checker.checkAll([
    '/project/src/main.ts',
    '/etc/passwd',
    '/project/lib/util.ts',
  ]);
  assertEqual(results.filter(r => r.allowed).length, 2, 'two paths should be allowed');
  assertEqual(results.filter(r => !r.allowed).length, 1, 'one path should be denied');
  console.log('✓ testBulkCheck');
}

function testNormalizedPath() {
  const checker = new FilePathBoundaryChecker({ rootDir: '/project' });
  const result = checker.check('/project/src/../src/main.ts');
  assert(result.allowed, 'self-referential traversal that stays inside root should be allowed');
  assertEqual(result.normalizedPath, '/project/src/main.ts', 'should return normalized path');
  console.log('✓ testNormalizedPath');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testAllowedPathInsideRoot();
    testDeniedPathOutsideRoot();
    testTraversalAttack();
    testRootPathItself();
    testTrailingSlashNormalization();
    testAllowListOverride();
    testDenyListBlock();
    testNestedTraversalDotDot();
    testBulkCheck();
    testNormalizedPath();
    console.log('\n✅ All FilePathBoundaryChecker tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
