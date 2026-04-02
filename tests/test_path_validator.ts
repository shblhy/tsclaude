/**
 * 测试：PathValidator - 路径安全验证
 *
 * Cycle 39：目录限制、路径遍历检测、允许/拒绝列表
 */

import { PathValidator } from '../src/services/path_validator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本安全检查 ──

console.log('基本安全检查');

{
  const v = new PathValidator('/workspace');
  assert(v.isAllowed('/workspace/src/main.ts'), '工作目录内允许');
  assert(v.isAllowed('/workspace/package.json'), '根文件允许');
  assert(!v.isAllowed('/etc/passwd'), '系统文件拒绝');
  assert(!v.isAllowed('/home/user/.ssh/id_rsa'), 'SSH 密钥拒绝');
}

// ── 路径遍历攻击 ──

console.log('路径遍历攻击');

{
  const v = new PathValidator('/workspace');
  assert(!v.isAllowed('/workspace/../etc/passwd'), '../ 攻击拒绝');
  assert(!v.isAllowed('/workspace/src/../../etc/shadow'), '多层 ../ 拒绝');
  assert(v.isAllowed('/workspace/src/../lib/utils.ts'), '合法的 ../ 允许（仍在工作目录内）');
}

// ── 多个允许目录 ──

console.log('多个允许目录');

{
  const v = new PathValidator('/workspace', { additionalDirs: ['/tmp', '/home/user/data'] });
  assert(v.isAllowed('/workspace/file.ts'), '工作目录内允许');
  assert(v.isAllowed('/tmp/cache.json'), '/tmp 允许');
  assert(v.isAllowed('/home/user/data/input.csv'), '数据目录允许');
  assert(!v.isAllowed('/home/user/secret.txt'), '非允许目录拒绝');
}

// ── 拒绝模式 ──

console.log('拒绝模式');

{
  const v = new PathValidator('/workspace', {
    denyPatterns: [/\.env$/, /\.secret$/, /node_modules/],
  });
  assert(!v.isAllowed('/workspace/.env'), '.env 拒绝');
  assert(!v.isAllowed('/workspace/config.secret'), '.secret 拒绝');
  assert(!v.isAllowed('/workspace/node_modules/pkg/index.js'), 'node_modules 拒绝');
  assert(v.isAllowed('/workspace/src/main.ts'), '正常文件允许');
}

// ── 内置敏感路径 ──

console.log('内置敏感路径');

{
  const v = new PathValidator('/workspace');
  assert(!v.isAllowed('/workspace/.git/config'), '.git 目录拒绝');
  assert(!v.isAllowed('/workspace/.env'), '.env 拒绝');
  assert(!v.isAllowed('/workspace/.env.local'), '.env.local 拒绝');
  assert(v.isAllowed('/workspace/.gitignore'), '.gitignore 允许');
  assert(v.isAllowed('/workspace/.eslintrc.js'), '.eslintrc 允许');
}

// ── 相对路径 ──

console.log('相对路径');

{
  const v = new PathValidator('/workspace');
  // 相对路径应被拒绝（不安全）
  assert(!v.isAllowed('src/main.ts'), '相对路径拒绝');
  assert(!v.isAllowed('./src/main.ts'), './ 相对路径拒绝');
}

// ── validate 返回详细信息 ──

console.log('validate 详细信息');

{
  const v = new PathValidator('/workspace');
  const r1 = v.validate('/workspace/src/main.ts');
  assertEq(r1.allowed, true, '允许');
  assertEq(r1.reason, '', '无拒绝原因');

  const r2 = v.validate('/etc/passwd');
  assertEq(r2.allowed, false, '拒绝');
  assert(r2.reason.length > 0, '有拒绝原因');
}

{
  const v = new PathValidator('/workspace');
  const r = v.validate('/workspace/.env');
  assertEq(r.allowed, false, '.env 拒绝');
  assert(r.reason.includes('敏感') || r.reason.includes('sensitive') || r.reason.includes('.env'), '原因提到敏感');
}

// ── 空路径 ──

console.log('空路径');

{
  const v = new PathValidator('/workspace');
  assertEq(v.isAllowed(''), false, '空路径拒绝');
  assertEq(v.isAllowed('  '), false, '空白路径拒绝');
}

// ── 只读模式检查 ──

console.log('只读模式');

{
  const v = new PathValidator('/workspace');
  // isAllowedWrite 额外检查写操作限制
  assert(v.isAllowedWrite('/workspace/src/main.ts'), '源码可写');
  assert(!v.isAllowedWrite('/workspace/.git/HEAD'), '.git 不可写');
  assert(!v.isAllowedWrite('/etc/hosts'), '系统文件不可写');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
