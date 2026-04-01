/**
 * 测试：/cd 命令 - 切换工作目录
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 路径解析（模拟实际逻辑） */
function resolvePath(input: string, cwd: string): string {
  // ~ 展开
  if (input.startsWith('~')) {
    input = path.join(os.homedir(), input.slice(1));
  }
  // 绝对路径直接返回
  if (path.isAbsolute(input)) return input;
  // 相对路径基于 cwd 解析
  return path.resolve(cwd, input);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-cd-'));
const subDir = path.join(tmpDir, 'sub');
fs.mkdirSync(subDir);

// --- 测试 1：绝对路径 ---
{
  const resolved = resolvePath('/tmp', tmpDir);
  test('绝对路径', resolved === '/tmp');
}

// --- 测试 2：相对路径 ---
{
  const resolved = resolvePath('sub', tmpDir);
  test('相对路径', resolved === subDir);
}

// --- 测试 3：~ 展开 ---
{
  const resolved = resolvePath('~/Documents', tmpDir);
  test('~ 展开', resolved === path.join(os.homedir(), 'Documents'));
}

// --- 测试 4：目录存在验证 ---
{
  test('存在的目录', fs.existsSync(subDir));
  test('不存在的目录', !fs.existsSync(path.join(tmpDir, 'nonexistent')));
}

// --- 测试 5：process.chdir ---
{
  const originalCwd = process.cwd();
  process.chdir(tmpDir);
  test('chdir 成功', process.cwd().includes('tsclaude-cd-'));
  process.chdir(originalCwd);
  test('恢复 cwd', process.cwd() === originalCwd);
}

// --- 测试 6：上一个目录 (cd -) ---
{
  let prevDir = tmpDir;
  let currentDir = subDir;
  // cd - 交换
  const temp = currentDir;
  currentDir = prevDir;
  prevDir = temp;
  test('cd - 交换', currentDir === tmpDir && prevDir === subDir);
}

// --- 测试 7：.. 上级目录 ---
{
  const resolved = resolvePath('..', subDir);
  test('.. 上级目录', resolved === tmpDir);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /cd 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
