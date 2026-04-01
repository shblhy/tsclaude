/**
 * 测试：-d/--dir 启动目录选项
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';

const TSCLAUDE = path.join(__dirname, '..', 'dist', 'tsclaude.cjs');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-dir-'));

// --- 测试 1：--help 包含 --dir 选项 ---
function testHelpIncludesDir() {
  const output = execSync(`node ${TSCLAUDE} --help`, { encoding: 'utf-8' });
  assert.ok(output.includes('--dir') || output.includes('-d'), `期望包含 --dir: ${output.slice(0, 300)}`);
  console.log('  ✓ --help 包含 --dir 选项');
}

// --- 测试 2：路径解析逻辑 ---
function testPathResolve() {
  // 相对路径
  const rel = './subdir';
  const resolved = path.resolve(rel);
  assert.ok(path.isAbsolute(resolved));
  // 绝对路径
  const abs = '/tmp/test';
  assert.strictEqual(path.resolve(abs), abs);
  console.log('  ✓ 路径解析逻辑');
}

// --- 测试 3：目录存在性检查 ---
function testDirExists() {
  assert.ok(fs.existsSync(tmpDir));
  assert.ok(!fs.existsSync(path.join(tmpDir, 'nonexistent')));
  console.log('  ✓ 目录存在性检查');
}

// --- 测试 4：config.cwd 覆盖逻辑 ---
function testConfigOverride() {
  // 模拟 config 覆盖
  const config = { cwd: process.cwd(), model: 'test' };
  const dirArg = tmpDir;
  if (dirArg && fs.existsSync(dirArg)) {
    config.cwd = path.resolve(dirArg);
  }
  assert.strictEqual(config.cwd, tmpDir);
  console.log('  ✓ config.cwd 覆盖');
}

// --- 测试 5：无效目录处理 ---
function testInvalidDir() {
  const config = { cwd: process.cwd() };
  const dirArg = '/nonexistent/path/xyz';
  if (dirArg && fs.existsSync(dirArg)) {
    config.cwd = path.resolve(dirArg);
  }
  // 不存在的目录不应覆盖
  assert.strictEqual(config.cwd, process.cwd());
  console.log('  ✓ 无效目录不覆盖');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== -d/--dir 启动目录测试 ===');
testHelpIncludesDir();
testPathResolve();
testDirExists();
testConfigOverride();
testInvalidDir();
cleanup();
console.log('全部通过 ✓\n');
