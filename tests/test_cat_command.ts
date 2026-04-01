/**
 * 测试：/cat 命令 - 快速查看文件
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-cat-'));

function setup() {
  const lines = Array.from({ length: 20 }, (_, i) => `line ${i + 1}: content here`);
  fs.writeFileSync(path.join(tmpDir, 'sample.ts'), lines.join('\n'));
  fs.writeFileSync(path.join(tmpDir, 'empty.ts'), '');
  console.log('  ✓ 测试文件准备');
}

/** 读取文件并格式化（模拟 /cat 命令逻辑） */
function catFile(filePath: string, range?: string): { lines: string[]; total: number } | { error: string } {
  if (!fs.existsSync(filePath)) {
    return { error: `文件不存在: ${filePath}` };
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const allLines = content.split('\n');
  const total = allLines.length;

  let start = 1;
  let end = total;

  if (range) {
    const parts = range.split(':');
    if (parts.length === 2) {
      start = Math.max(1, parseInt(parts[0]) || 1);
      end = Math.min(total, parseInt(parts[1]) || total);
    } else if (parts.length === 1) {
      start = Math.max(1, parseInt(parts[0]) || 1);
      end = start;
    }
  }

  const selected = allLines.slice(start - 1, end);
  const formatted = selected.map((line, i) => {
    const lineNum = String(start + i).padStart(4);
    return `${lineNum} │ ${line}`;
  });

  return { lines: formatted, total };
}

// --- 测试 1：读取全部内容 ---
function testReadAll() {
  const result = catFile(path.join(tmpDir, 'sample.ts'));
  assert.ok(!('error' in result));
  if ('lines' in result) {
    assert.strictEqual(result.lines.length, 20);
    assert.strictEqual(result.total, 20);
    assert.ok(result.lines[0].includes('1'));
    assert.ok(result.lines[0].includes('line 1'));
  }
  console.log('  ✓ 读取全部内容');
}

// --- 测试 2：行范围选择 ---
function testRange() {
  const result = catFile(path.join(tmpDir, 'sample.ts'), '5:10');
  assert.ok(!('error' in result));
  if ('lines' in result) {
    assert.strictEqual(result.lines.length, 6);
    assert.ok(result.lines[0].includes('line 5'));
    assert.ok(result.lines[5].includes('line 10'));
  }
  console.log('  ✓ 行范围选择');
}

// --- 测试 3：单行 ---
function testSingleLine() {
  const result = catFile(path.join(tmpDir, 'sample.ts'), '3');
  assert.ok(!('error' in result));
  if ('lines' in result) {
    assert.strictEqual(result.lines.length, 1);
    assert.ok(result.lines[0].includes('line 3'));
  }
  console.log('  ✓ 单行选择');
}

// --- 测试 4：超出范围裁剪 ---
function testOutOfRange() {
  const result = catFile(path.join(tmpDir, 'sample.ts'), '18:100');
  assert.ok(!('error' in result));
  if ('lines' in result) {
    assert.strictEqual(result.lines.length, 3); // 18, 19, 20
  }
  console.log('  ✓ 超出范围裁剪');
}

// --- 测试 5：文件不存在 ---
function testNotFound() {
  const result = catFile(path.join(tmpDir, 'nope.ts'));
  assert.ok('error' in result);
  console.log('  ✓ 文件不存在报错');
}

// --- 测试 6：行号格式化 ---
function testLineNumberFormat() {
  const result = catFile(path.join(tmpDir, 'sample.ts'), '1:3');
  assert.ok(!('error' in result));
  if ('lines' in result) {
    // 行号应该右对齐且有 │ 分隔符
    assert.ok(result.lines[0].includes('│'));
    assert.ok(result.lines[0].trimStart().startsWith('1'));
  }
  console.log('  ✓ 行号格式化正确');
}

// --- 测试 7：空文件 ---
function testEmptyFile() {
  const result = catFile(path.join(tmpDir, 'empty.ts'));
  assert.ok(!('error' in result));
  if ('lines' in result) {
    assert.strictEqual(result.total, 1); // 空文件 split('\n') 产生 ['']
  }
  console.log('  ✓ 空文件处理');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== /cat 命令测试 ===');
setup();
testReadAll();
testRange();
testSingleLine();
testOutOfRange();
testNotFound();
testLineNumberFormat();
testEmptyFile();
cleanup();
console.log('全部通过 ✓\n');
