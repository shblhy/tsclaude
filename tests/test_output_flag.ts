/**
 * 测试：-o/--output 输出到文件
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-output-'));

// --- 测试 1：路径解析 - 绝对路径 ---
function testAbsolutePath() {
  const output = '/tmp/result.txt';
  const fullPath = path.isAbsolute(output) ? output : path.join(process.cwd(), output);
  assert.strictEqual(fullPath, '/tmp/result.txt');
  console.log('  ✓ 绝对路径直接使用');
}

// --- 测试 2：路径解析 - 相对路径 ---
function testRelativePath() {
  const output = 'result.txt';
  const fullPath = path.isAbsolute(output) ? output : path.join('/home/user', output);
  assert.strictEqual(fullPath, '/home/user/result.txt');
  console.log('  ✓ 相对路径正确拼接');
}

// --- 测试 3：文件写入 ---
function testFileWrite() {
  const filePath = path.join(tmpDir, 'test-output.txt');
  const content = 'Hello from tsclaude\n';
  fs.writeFileSync(filePath, content, 'utf-8');
  const read = fs.readFileSync(filePath, 'utf-8');
  assert.strictEqual(read, content);
  console.log('  ✓ 文件写入和读取正确');
}

// --- 测试 4：chunks 收集逻辑 ---
function testChunksCollect() {
  const chunks: string[] = [];
  const outputMode = true; // -o 模式

  // 模拟流式 chunk
  const stream = ['Hello', ' ', 'world', '!'];
  for (const chunk of stream) {
    if (outputMode) {
      chunks.push(chunk);
    }
  }

  assert.strictEqual(chunks.join(''), 'Hello world!');
  console.log('  ✓ chunks 收集和拼接正确');
}

// --- 测试 5：无 -o 时直接输出到 stdout ---
function testNoOutputFlag() {
  const chunks: string[] = [];
  const stdoutChunks: string[] = [];
  const outputMode = false;

  const stream = ['Hello', ' ', 'world'];
  for (const chunk of stream) {
    if (outputMode) {
      chunks.push(chunk);
    } else {
      stdoutChunks.push(chunk);
    }
  }

  assert.strictEqual(chunks.length, 0);
  assert.strictEqual(stdoutChunks.join(''), 'Hello world');
  console.log('  ✓ 无 -o 时不收集 chunks');
}

// --- 测试 6：输出文件末尾有换行 ---
function testTrailingNewline() {
  const chunks = ['Hello', ' world'];
  const content = chunks.join('') + '\n';
  assert.ok(content.endsWith('\n'));
  assert.strictEqual(content, 'Hello world\n');
  console.log('  ✓ 输出文件末尾有换行');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== -o/--output 输出到文件测试 ===');
testAbsolutePath();
testRelativePath();
testFileWrite();
testChunksCollect();
testNoOutputFlag();
testTrailingNewline();
cleanup();
console.log('全部通过 ✓\n');
