/**
 * 测试：/blame 命令 - Git blame 集成
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 解析行范围 */
function parseLineRange(arg: string): { start: number; end: number } | null {
  if (!arg) return null;
  const match = arg.match(/^(\d+)(?:-(\d+))?$/);
  if (!match) return null;
  const start = parseInt(match[1], 10);
  const end = match[2] ? parseInt(match[2], 10) : start;
  if (start <= 0 || end <= 0 || end < start) return null;
  return { start, end };
}

/** 解析 git blame 输出行 */
function parseGitBlameLine(line: string): { hash: string; author: string; date: string; lineNo: number; content: string } | null {
  // git blame --porcelain 格式太复杂，用普通格式
  // 格式: ^abc1234 (Author Name 2024-01-01 10:00:00 +0800 1) content
  const match = line.match(/^\^?([a-f0-9]+)\s+\((.+?)\s+(\d{4}-\d{2}-\d{2})\s+\d{2}:\d{2}:\d{2}\s+[+-]\d{4}\s+(\d+)\)\s?(.*)/);
  if (!match) return null;
  return {
    hash: match[1].slice(0, 8),
    author: match[2].trim(),
    date: match[3],
    lineNo: parseInt(match[4], 10),
    content: match[5],
  };
}

// --- 测试 1：行范围解析 ---
{
  const r1 = parseLineRange('10');
  test('单行', r1 !== null && r1.start === 10 && r1.end === 10);

  const r2 = parseLineRange('5-15');
  test('范围', r2 !== null && r2.start === 5 && r2.end === 15);

  test('空字符串', parseLineRange('') === null);
  test('无效', parseLineRange('abc') === null);
  test('反向范围', parseLineRange('10-5') === null);
  test('零', parseLineRange('0') === null);
}

// --- 测试 2：blame 行解析 ---
{
  const line1 = '^abc1234f (John Doe 2024-03-15 10:30:00 +0800 42) const x = 1;';
  const parsed = parseGitBlameLine(line1);
  test('解析 hash', parsed?.hash === 'abc1234f');
  test('解析作者', parsed?.author === 'John Doe');
  test('解析日期', parsed?.date === '2024-03-15');
  test('解析行号', parsed?.lineNo === 42);
  test('解析内容', parsed?.content === 'const x = 1;');
}

// --- 测试 3：无匹配 ---
{
  test('空行', parseGitBlameLine('') === null);
  test('非 blame 格式', parseGitBlameLine('not a blame line') === null);
}

// --- 测试 4：多作者 ---
{
  const line = 'def5678a (Jane Smith 2025-01-20 08:00:00 +0000  1) import os';
  const p = parseGitBlameLine(line);
  test('多作者解析', p?.author === 'Jane Smith');
  test('行号1', p?.lineNo === 1);
}

// --- 测试 5：构建 git blame 命令 ---
{
  const buildCmd = (file: string, range: { start: number; end: number } | null): string => {
    let cmd = `git blame "${file}"`;
    if (range) cmd += ` -L ${range.start},${range.end}`;
    return cmd;
  };
  test('无范围', buildCmd('src/main.ts', null) === 'git blame "src/main.ts"');
  test('有范围', buildCmd('src/main.ts', { start: 10, end: 20 }) === 'git blame "src/main.ts" -L 10,20');
}

console.log(`\n=== /blame 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
