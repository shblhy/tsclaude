/**
 * 测试：/compare 命令 - 文件对比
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

/** 简单 unified diff（从 edit_tool 复用的核心逻辑） */
function simpleUnifiedDiff(fileName: string, oldStr: string, newStr: string, startLine: number = 1): string {
  const oldLines = oldStr.split('\n');
  const newLines = newStr.split('\n');
  const lines: string[] = [
    `--- a/${fileName}`,
    `+++ b/${fileName}`,
    `@@ -${startLine},${oldLines.length} +${startLine},${newLines.length} @@`,
  ];
  for (const l of oldLines) lines.push(`-${l}`);
  for (const l of newLines) lines.push(`+${l}`);
  return lines.join('\n');
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-compare-'));
const file1 = path.join(tmpDir, 'old.ts');
const file2 = path.join(tmpDir, 'new.ts');
fs.writeFileSync(file1, 'const x = 1;\nconst y = 2;\n');
fs.writeFileSync(file2, 'const x = 1;\nconst y = 3;\nconst z = 4;\n');

// --- 测试 1：diff 包含文件名 ---
{
  const old = fs.readFileSync(file1, 'utf-8');
  const newer = fs.readFileSync(file2, 'utf-8');
  const diff = simpleUnifiedDiff('compare', old, newer);
  test('diff 包含 ---', diff.includes('--- a/compare'));
  test('diff 包含 +++', diff.includes('+++ b/compare'));
}

// --- 测试 2：diff 显示变更 ---
{
  const old = fs.readFileSync(file1, 'utf-8');
  const newer = fs.readFileSync(file2, 'utf-8');
  const diff = simpleUnifiedDiff('file', old, newer);
  test('diff 包含删除行', diff.includes('-const y = 2;'));
  test('diff 包含新增行', diff.includes('+const y = 3;'));
  test('diff 包含新行', diff.includes('+const z = 4;'));
}

// --- 测试 3：相同文件 ---
{
  const content = 'same content\n';
  const diff = simpleUnifiedDiff('file', content, content);
  test('相同文件有 @@ 头', diff.includes('@@'));
}

// --- 测试 4：空文件对比 ---
{
  const diff = simpleUnifiedDiff('file', '', 'new content\n');
  test('空文件 → 新内容', diff.includes('+new content'));
}

// --- 测试 5：路径解析 ---
{
  const fp = '/a/b/c.ts';
  const short = fp.split('/').slice(-2).join('/');
  test('路径缩短', short === 'b/c.ts');
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /compare 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
