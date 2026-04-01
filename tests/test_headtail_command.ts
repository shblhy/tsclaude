/**
 * 测试：/head /tail 命令 - 文件头尾查看
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 获取文件头部N行 */
function headLines(content: string, n: number = 10): string[] {
  const lines = content.split('\n');
  return lines.slice(0, n);
}

/** 获取文件尾部N行 */
function tailLines(content: string, n: number = 10): string[] {
  const lines = content.split('\n');
  // 如果最后一行是空的（文件以\n结尾），忽略它
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines.slice(-n);
}

/** 解析 head/tail 参数 */
function parseHeadTailArgs(arg: string): { filePath: string; lines: number } | null {
  const parts = arg.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return null;

  // /head 20 file.txt 或 /head file.txt
  if (parts.length >= 2 && /^\d+$/.test(parts[0])) {
    return {
      lines: parseInt(parts[0], 10),
      filePath: parts.slice(1).join(' '),
    };
  }

  return {
    lines: 10, // 默认
    filePath: parts.join(' '),
  };
}

/** 添加行号 */
function addLineNumbers(lines: string[], startLine: number = 1): string[] {
  const maxWidth = String(startLine + lines.length - 1).length;
  return lines.map((line, i) => {
    const num = String(startLine + i).padStart(maxWidth);
    return `${num} │ ${line}`;
  });
}

// 创建测试文件
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-headtail-'));
const lines20 = Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`).join('\n') + '\n';
fs.writeFileSync(path.join(tmpDir, 'test.txt'), lines20);

// --- 测试 1：head 默认10行 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = headLines(content);
  test('head 默认10行', result.length === 10);
  test('head 首行', result[0] === 'Line 1');
  test('head 末行', result[9] === 'Line 10');
}

// --- 测试 2：head 指定行数 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = headLines(content, 5);
  test('head 5行', result.length === 5);
  test('head 5末行', result[4] === 'Line 5');
}

// --- 测试 3：head 超过文件长度 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = headLines(content, 100);
  test('head 超过不报错', result.length <= 21); // 20行 + 可能的尾部空行
}

// --- 测试 4：tail 默认10行 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = tailLines(content);
  test('tail 默认10行', result.length === 10);
  test('tail 首行', result[0] === 'Line 11');
  test('tail 末行', result[9] === 'Line 20');
}

// --- 测试 5：tail 指定行数 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = tailLines(content, 3);
  test('tail 3行', result.length === 3);
  test('tail 3首行', result[0] === 'Line 18');
}

// --- 测试 6：空文件 ---
{
  fs.writeFileSync(path.join(tmpDir, 'empty.txt'), '');
  const content = fs.readFileSync(path.join(tmpDir, 'empty.txt'), 'utf-8');
  const h = headLines(content);
  test('空文件 head', h.length <= 1);
  const t = tailLines(content);
  test('空文件 tail', t.length === 0);
}

// --- 测试 7：单行文件 ---
{
  fs.writeFileSync(path.join(tmpDir, 'single.txt'), 'only line\n');
  const content = fs.readFileSync(path.join(tmpDir, 'single.txt'), 'utf-8');
  const h = headLines(content, 10);
  test('单行 head 包含内容', h[0] === 'only line');
  const t = tailLines(content, 10);
  test('单行 tail 包含内容', t[0] === 'only line');
}

// --- 测试 8：解析参数 ---
{
  const r1 = parseHeadTailArgs('test.txt');
  test('默认行数', r1?.lines === 10);
  test('文件名', r1?.filePath === 'test.txt');

  const r2 = parseHeadTailArgs('20 test.txt');
  test('指定行数', r2?.lines === 20);
  test('指定后文件', r2?.filePath === 'test.txt');

  const r3 = parseHeadTailArgs('');
  test('空参数', r3 === null);
}

// --- 测试 9：行号 ---
{
  const numbered = addLineNumbers(['a', 'b', 'c'], 1);
  test('行号格式', numbered[0].includes('1'));
  test('行号分隔', numbered[0].includes('│'));
  test('行号内容', numbered[0].includes('a'));

  const numbered10 = addLineNumbers(['x', 'y'], 99);
  test('行号对齐', numbered10[0].includes('99'));
  test('行号100', numbered10[1].includes('100'));
}

// --- 测试 10：head 1行 ---
{
  const content = fs.readFileSync(path.join(tmpDir, 'test.txt'), 'utf-8');
  const result = headLines(content, 1);
  test('head 1行', result.length === 1);
  test('head 1行内容', result[0] === 'Line 1');
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /head /tail 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
