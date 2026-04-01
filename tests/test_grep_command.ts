/**
 * 测试：/grep 命令 - 代码搜索
 */
import * as assert from 'node:assert';
import * as child_process from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-grep-'));

function setup() {
  // 创建测试文件
  fs.writeFileSync(path.join(tmpDir, 'hello.ts'), `
function hello() {
  console.log("Hello, world!");
}
function greet(name: string) {
  return "Hello, " + name;
}
`);
  fs.writeFileSync(path.join(tmpDir, 'math.ts'), `
export function add(a: number, b: number) { return a + b; }
export function multiply(a: number, b: number) { return a * b; }
`);
  fs.mkdirSync(path.join(tmpDir, 'sub'));
  fs.writeFileSync(path.join(tmpDir, 'sub', 'deep.ts'), `
function deepFunction() {
  return "deep";
}
`);
  console.log('  ✓ 测试文件准备');
}

/** 执行 grep 搜索（模拟 /grep 命令逻辑） */
function grepSearch(pattern: string, searchPath: string, maxLines: number = 20): string[] {
  try {
    const result = child_process.execSync(
      `grep -rn --include="*.ts" --include="*.js" --include="*.tsx" --include="*.jsx" --include="*.py" --include="*.go" --include="*.rs" ${JSON.stringify(pattern)} ${JSON.stringify(searchPath)}`,
      { encoding: 'utf-8', maxBuffer: 1024 * 1024 },
    );
    const lines = result.trim().split('\n').filter(Boolean);
    return lines.slice(0, maxLines);
  } catch (e: any) {
    if (e.status === 1) return []; // grep 没有匹配
    throw e;
  }
}

/** 格式化搜索结果 */
function formatGrepResults(lines: string[], basePath: string): string {
  if (lines.length === 0) return '未找到匹配项。';
  const formatted = lines.map(line => {
    // 去掉基础路径前缀，让输出更简洁
    if (line.startsWith(basePath)) {
      return line.slice(basePath.length + 1);
    }
    return line;
  });
  return formatted.join('\n');
}

// --- 测试 1：基本搜索 ---
function testBasicSearch() {
  const results = grepSearch('Hello', tmpDir);
  assert.ok(results.length >= 2, `应至少 2 个匹配，实际 ${results.length}`);
  assert.ok(results.some(r => r.includes('hello.ts')));
  console.log('  ✓ 基本搜索');
}

// --- 测试 2：正则搜索 ---
function testRegexSearch() {
  const results = grepSearch('function.*name', tmpDir);
  assert.ok(results.length >= 1);
  assert.ok(results.some(r => r.includes('greet')));
  console.log('  ✓ 正则搜索');
}

// --- 测试 3：递归搜索子目录 ---
function testRecursiveSearch() {
  const results = grepSearch('deepFunction', tmpDir);
  assert.ok(results.length >= 1);
  assert.ok(results.some(r => r.includes('sub/deep.ts') || r.includes('sub\\deep.ts')));
  console.log('  ✓ 递归搜索子目录');
}

// --- 测试 4：限制行数 ---
function testMaxLines() {
  const results = grepSearch('function', tmpDir, 2);
  assert.strictEqual(results.length, 2);
  console.log('  ✓ 限制行数');
}

// --- 测试 5：无匹配 ---
function testNoMatch() {
  const results = grepSearch('nonexistentpattern12345', tmpDir);
  assert.strictEqual(results.length, 0);
  console.log('  ✓ 无匹配返回空');
}

// --- 测试 6：格式化结果 ---
function testFormatResults() {
  const lines = [`${tmpDir}/hello.ts:2:function hello() {`, `${tmpDir}/hello.ts:5:function greet(name: string) {`];
  const formatted = formatGrepResults(lines, tmpDir);
  assert.ok(!formatted.includes(tmpDir)); // 不包含完整路径
  assert.ok(formatted.includes('hello.ts:2'));
  console.log('  ✓ 格式化结果');
}

// --- 测试 7：空结果格式化 ---
function testFormatEmpty() {
  const formatted = formatGrepResults([], tmpDir);
  assert.ok(formatted.includes('未找到'));
  console.log('  ✓ 空结果提示');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== /grep 命令测试 ===');
setup();
testBasicSearch();
testRegexSearch();
testRecursiveSearch();
testMaxLines();
testNoMatch();
testFormatResults();
testFormatEmpty();
cleanup();
console.log('全部通过 ✓\n');
