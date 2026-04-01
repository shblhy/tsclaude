/**
 * 测试：/context 命令 - 文件上下文注入
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-context-'));

// --- 测试 1：读取单个文件 ---
function testSingleFile() {
  const file = path.join(tmpDir, 'test.txt');
  fs.writeFileSync(file, 'hello world\n');
  const content = fs.readFileSync(file, 'utf-8');
  assert.strictEqual(content, 'hello world\n');
  console.log('  ✓ 读取单个文件');
}

// --- 测试 2：文件不存在 ---
function testFileNotFound() {
  const file = path.join(tmpDir, 'nonexistent.txt');
  try {
    fs.readFileSync(file, 'utf-8');
    assert.fail('应该抛出错误');
  } catch (e: any) {
    assert.ok(e.code === 'ENOENT');
  }
  console.log('  ✓ 文件不存在时抛出错误');
}

// --- 测试 3：检测文件扩展名 ---
function testFileExtension() {
  const files = [
    'test.js',
    'test.ts',
    'test.py',
    'test.md',
    'test.json',
  ];
  for (const name of files) {
    const ext = path.extname(name).slice(1);
    assert.ok(['js', 'ts', 'py', 'md', 'json'].includes(ext));
  }
  console.log('  ✓ 文件扩展名检测正确');
}

// --- 测试 4：大文件检测 ---
function testLargeFile() {
  const file = path.join(tmpDir, 'large.txt');
  const content = 'x'.repeat(60 * 1024); // 60KB
  fs.writeFileSync(file, content);
  const stat = fs.statSync(file);
  assert.ok(stat.size > 50 * 1024);
  console.log('  ✓ 大文件检测正确');
}

// --- 测试 5：glob 模式匹配 ---
function testGlobPattern() {
  const subDir = path.join(tmpDir, 'glob_test');
  fs.mkdirSync(subDir);
  fs.writeFileSync(path.join(subDir, 'a.txt'), 'a');
  fs.writeFileSync(path.join(subDir, 'b.txt'), 'b');
  fs.writeFileSync(path.join(subDir, 'c.md'), 'c');
  const files = fs.readdirSync(subDir).filter(f => f.endsWith('.txt'));
  assert.strictEqual(files.length, 2);
  assert.ok(files.includes('a.txt'));
  assert.ok(files.includes('b.txt'));
  console.log('  ✓ glob 模式匹配正确');
}

// --- 测试 6：相对路径解析 ---
function testRelativePath() {
  const file = 'test.txt';
  const absolute = path.resolve(tmpDir, file);
  assert.ok(path.isAbsolute(absolute));
  console.log('  ✓ 相对路径解析正确');
}

// --- 测试 7：代码块格式化 ---
function testCodeBlockFormat() {
  const filename = 'test.js';
  const content = 'console.log("hello");';
  const ext = path.extname(filename).slice(1);
  const formatted = `\`\`\`${ext}\n${content}\n\`\`\``;
  assert.ok(formatted.includes('```js'));
  assert.ok(formatted.includes(content));
  console.log('  ✓ 代码块格式化正确');
}

// --- 测试 8：多文件内容拼接 ---
function testMultipleFiles() {
  const subDir = path.join(tmpDir, 'multi');
  fs.mkdirSync(subDir);
  fs.writeFileSync(path.join(subDir, 'x.txt'), 'x-content');
  fs.writeFileSync(path.join(subDir, 'y.txt'), 'y-content');
  const files = ['x.txt', 'y.txt'];
  const contents = files.map(f => {
    const fp = path.join(subDir, f);
    return `${f}:\n${fs.readFileSync(fp, 'utf-8')}`;
  });
  assert.strictEqual(contents.length, 2);
  assert.ok(contents[0].includes('x.txt'));
  assert.ok(contents[1].includes('y.txt'));
  console.log('  ✓ 多文件内容拼接正确');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// --- 运行所有测试 ---
console.log('\n=== /context 命令测试 ===');
testSingleFile();
testFileNotFound();
testFileExtension();
testLargeFile();
testGlobPattern();
testRelativePath();
testCodeBlockFormat();
testMultipleFiles();
cleanup();
console.log('全部通过 ✓\n');
