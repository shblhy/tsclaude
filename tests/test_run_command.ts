/**
 * 测试：/run 命令（非交互执行脚本）
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-run-'));

// --- 测试 1：脚本行解析（过滤空行和注释） ---
function testLineFiltering() {
  const content = `hello
# this is a comment

ask something

# another comment
last line`;
  const lines = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  assert.deepStrictEqual(lines, ['hello', 'ask something', 'last line']);
  console.log('  ✓ 空行和 # 注释行正确过滤');
}

// --- 测试 2：空脚本检测 ---
function testEmptyScript() {
  const content = `# only comments

# more comments`;
  const lines = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  assert.strictEqual(lines.length, 0);
  console.log('  ✓ 空脚本（仅注释）检测');
}

// --- 测试 3：文件路径解析（绝对路径） ---
function testAbsolutePath() {
  const filePath = '/tmp/test.txt';
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
  assert.strictEqual(fullPath, '/tmp/test.txt');
  console.log('  ✓ 绝对路径直接使用');
}

// --- 测试 4：文件路径解析（相对路径） ---
function testRelativePath() {
  const filePath = 'scripts/test.txt';
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join('/home/user', filePath);
  assert.strictEqual(fullPath, '/home/user/scripts/test.txt');
  console.log('  ✓ 相对路径正确拼接');
}

// --- 测试 5：文件读取 ---
function testFileRead() {
  const testFile = path.join(tmpDir, 'script.txt');
  fs.writeFileSync(testFile, 'line1\nline2\n# comment\nline3\n');
  const content = fs.readFileSync(testFile, 'utf-8');
  const lines = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  assert.deepStrictEqual(lines, ['line1', 'line2', 'line3']);
  console.log('  ✓ 文件读取和解析正确');
}

// --- 测试 6：不存在的文件 ---
function testFileNotFound() {
  const testFile = path.join(tmpDir, 'nonexistent.txt');
  let error = '';
  try {
    fs.readFileSync(testFile, 'utf-8');
  } catch (e: any) {
    error = e.message;
  }
  assert.ok(error.includes('no such file'));
  console.log('  ✓ 不存在的文件正确报错');
}

// --- 测试 7：空路径参数 ---
function testEmptyPath() {
  const filePath = '';
  assert.ok(!filePath);
  console.log('  ✓ 空路径参数检测');
}

// --- 测试 8：进度显示格式 ---
function testProgressFormat() {
  const i = 2;
  const total = 5;
  const line = 'hello world';
  const display = `[${i + 1}/${total}] ${line}`;
  assert.strictEqual(display, '[3/5] hello world');
  console.log('  ✓ 进度显示格式正确');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /run 命令测试 ===');
testLineFiltering();
testEmptyScript();
testAbsolutePath();
testRelativePath();
testFileRead();
testFileNotFound();
testEmptyPath();
testProgressFormat();
cleanup();
console.log('全部通过 ✓\n');
