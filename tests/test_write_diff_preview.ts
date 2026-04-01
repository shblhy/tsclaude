/**
 * 测试：Write 工具 diff 预览
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-write-diff-'));

// --- 测试 1：新建文件显示 +N 行 ---
function testNewFile() {
  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const desc = tool.describeAction({
    file_path: path.join(tmpDir, 'new_file.ts'),
    content: 'line1\nline2\nline3',
  });
  assert.ok(desc.includes('新建文件'), `期望包含"新建文件": ${desc}`);
  assert.ok(desc.includes('+3 行'), `期望包含"+3 行": ${desc}`);
  assert.ok(desc.includes('+line1'));
  console.log('  ✓ 新建文件显示 +N 行');
}

// --- 测试 2：覆盖已有文件显示 diff ---
function testOverwriteFile() {
  const filePath = path.join(tmpDir, 'existing.ts');
  fs.writeFileSync(filePath, 'const x = 1;\nconst y = 2;\n');

  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const desc = tool.describeAction({
    file_path: filePath,
    content: 'const x = 1;\nconst y = 3;\n',
  });
  assert.ok(desc.includes('覆盖'), `期望包含"覆盖": ${desc}`);
  assert.ok(desc.includes('---'), `期望包含 diff 头: ${desc}`);
  assert.ok(desc.includes('+++'), `期望包含 diff 头: ${desc}`);
  assert.ok(desc.includes('-const y = 2;'), `期望包含旧行: ${desc}`);
  assert.ok(desc.includes('+const y = 3;'), `期望包含新行: ${desc}`);
  console.log('  ✓ 覆盖已有文件显示 unified diff');
}

// --- 测试 3：新建文件预览截断 ---
function testNewFileTruncate() {
  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const lines = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`);
  const desc = tool.describeAction({
    file_path: path.join(tmpDir, 'long_new.ts'),
    content: lines.join('\n'),
  });
  assert.ok(desc.includes('+20 行'));
  assert.ok(desc.includes('+line 1'));
  assert.ok(desc.includes('共 20 行'));
  console.log('  ✓ 新建文件预览截断');
}

// --- 测试 4：无效路径 ---
function testInvalidPath() {
  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const desc = tool.describeAction({ file_path: '', content: 'x' });
  assert.ok(desc.includes('无效'));
  console.log('  ✓ 无效路径处理');
}

// --- 测试 5：完全相同内容覆盖 ---
function testSameContent() {
  const filePath = path.join(tmpDir, 'same.ts');
  fs.writeFileSync(filePath, 'const a = 1;\n');

  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const desc = tool.describeAction({
    file_path: filePath,
    content: 'const a = 1;\n',
  });
  assert.ok(desc.includes('覆盖'));
  // diff 应该只有 context 行，没有 - 或 + 行
  console.log('  ✓ 完全相同内容覆盖');
}

// --- 测试 6：新建文件路径简化 ---
function testPathSimplify() {
  const { WriteTool } = require('../src/tools/write_tool.js');
  const tool = new WriteTool();
  const desc = tool.describeAction({
    file_path: '/home/user/project/src/utils/helper.ts',
    content: 'export function helper() {}',
  });
  assert.ok(desc.includes('utils/helper.ts'), `期望简化路径: ${desc}`);
  console.log('  ✓ 路径简化显示');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== Write 工具 diff 预览测试 ===');
testNewFile();
testOverwriteFile();
testNewFileTruncate();
testInvalidPath();
testSameContent();
testPathSimplify();
cleanup();
console.log('全部通过 ✓\n');
