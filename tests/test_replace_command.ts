/**
 * 测试：/replace 命令 - 文件内文本替换
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 执行文本替换（返回新内容和替换次数） */
function replaceInContent(
  content: string,
  pattern: string,
  replacement: string,
  useRegex: boolean = false,
): { result: string; count: number } {
  let count = 0;
  let result: string;

  if (useRegex) {
    const regex = new RegExp(pattern, 'g');
    result = content.replace(regex, () => {
      count++;
      return replacement;
    });
  } else {
    // 字面量全局替换
    result = content;
    while (result.includes(pattern)) {
      result = result.replace(pattern, replacement);
      count++;
    }
  }

  return { result, count };
}

/** 生成简单差异预览 */
function diffPreview(
  original: string,
  modified: string,
  contextLines: number = 2,
): string[] {
  const origLines = original.split('\n');
  const modLines = modified.split('\n');
  const output: string[] = [];

  // 找到变化行
  const maxLen = Math.max(origLines.length, modLines.length);
  const changedIndices: Set<number> = new Set();
  for (let i = 0; i < maxLen; i++) {
    if (origLines[i] !== modLines[i]) {
      changedIndices.add(i);
    }
  }

  if (changedIndices.size === 0) return ['（无变化）'];

  // 计算需要显示的行（变化行 + 上下文）
  const showIndices = new Set<number>();
  for (const idx of changedIndices) {
    for (let c = -contextLines; c <= contextLines; c++) {
      const line = idx + c;
      if (line >= 0 && line < maxLen) showIndices.add(line);
    }
  }

  const sortedShow = [...showIndices].sort((a, b) => a - b);
  let lastIdx = -2;

  for (const idx of sortedShow) {
    if (idx > lastIdx + 1) {
      output.push('  ...');
    }

    if (changedIndices.has(idx)) {
      if (idx < origLines.length) {
        output.push(`- ${origLines[idx]}`);
      }
      if (idx < modLines.length) {
        output.push(`+ ${modLines[idx]}`);
      }
    } else {
      const line = idx < modLines.length ? modLines[idx] : origLines[idx];
      output.push(`  ${line}`);
    }
    lastIdx = idx;
  }

  return output;
}

/** 解析替换命令参数 */
function parseReplaceArgs(arg: string): {
  filePath: string;
  pattern: string;
  replacement: string;
  apply: boolean;
  regex: boolean;
} | null {
  // 格式: [--apply] [--regex] <file> <pattern> <replacement>
  const parts: string[] = [];
  let apply = false;
  let regex = false;

  const tokens = arg.split(/\s+/);
  for (const token of tokens) {
    if (token === '--apply') { apply = true; continue; }
    if (token === '--regex') { regex = true; continue; }
    parts.push(token);
  }

  if (parts.length < 3) return null;

  return {
    filePath: parts[0],
    pattern: parts[1],
    replacement: parts[2],
    apply,
    regex,
  };
}

// --- 测试 1：简单替换 ---
{
  const { result, count } = replaceInContent('hello world', 'hello', 'hi');
  test('替换内容', result === 'hi world');
  test('替换次数', count === 1);
}

// --- 测试 2：多次替换 ---
{
  const { result, count } = replaceInContent('aaa bbb aaa', 'aaa', 'ccc');
  test('多次替换内容', result === 'ccc bbb ccc');
  test('多次替换次数', count === 2);
}

// --- 测试 3：无匹配 ---
{
  const { result, count } = replaceInContent('hello', 'xyz', 'abc');
  test('无匹配不变', result === 'hello');
  test('无匹配次数', count === 0);
}

// --- 测试 4：正则替换 ---
{
  const { result, count } = replaceInContent('foo123bar456', '\\d+', 'NUM', true);
  test('正则替换', result === 'fooNUMbarNUM');
  test('正则次数', count === 2);
}

// --- 测试 5：空替换（删除） ---
{
  const { result, count } = replaceInContent('a--b--c', '--', '');
  test('删除内容', result === 'abc');
  test('删除次数', count === 2);
}

// --- 测试 6：差异预览基本 ---
{
  const orig = 'line1\nline2\nline3';
  const mod = 'line1\nmodified\nline3';
  const diff = diffPreview(orig, mod);
  test('有 - 行', diff.some(l => l.startsWith('- ')));
  test('有 + 行', diff.some(l => l.startsWith('+ ')));
  test('包含原始', diff.some(l => l.includes('line2')));
  test('包含修改', diff.some(l => l.includes('modified')));
}

// --- 测试 7：差异预览无变化 ---
{
  const diff = diffPreview('same', 'same');
  test('无变化提示', diff[0] === '（无变化）');
}

// --- 测试 8：差异预览上下文 ---
{
  const orig = 'a\nb\nc\nd\ne\nf\ng';
  const mod = 'a\nb\nc\nD\ne\nf\ng';
  const diff = diffPreview(orig, mod, 1);
  test('有上下文', diff.some(l => l.startsWith('  c'))); // c 是变化行 d 的上一行
  test('有省略号', diff.some(l => l.includes('...')));
}

// --- 测试 9：解析参数基本 ---
{
  const parsed = parseReplaceArgs('file.ts hello world');
  test('解析文件', parsed?.filePath === 'file.ts');
  test('解析模式', parsed?.pattern === 'hello');
  test('解析替换', parsed?.replacement === 'world');
  test('默认不应用', parsed?.apply === false);
  test('默认不正则', parsed?.regex === false);
}

// --- 测试 10：解析参数带标志 ---
{
  const parsed = parseReplaceArgs('--apply --regex file.ts \\d+ NUM');
  test('标志 apply', parsed?.apply === true);
  test('标志 regex', parsed?.regex === true);
  test('标志后文件', parsed?.filePath === 'file.ts');
}

// --- 测试 11：参数不足 ---
{
  const parsed = parseReplaceArgs('file.ts hello');
  test('参数不足返回null', parsed === null);
}

// --- 测试 12：文件实际替换 ---
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-replace-'));
  const fp = path.join(tmpDir, 'test.txt');
  fs.writeFileSync(fp, 'foo bar foo baz\nsecond line foo\n');

  const content = fs.readFileSync(fp, 'utf-8');
  const { result, count } = replaceInContent(content, 'foo', 'qux');
  test('文件替换次数', count === 3);

  fs.writeFileSync(fp, result, 'utf-8');
  const after = fs.readFileSync(fp, 'utf-8');
  test('文件写入正确', after === 'qux bar qux baz\nsecond line qux\n');
  test('无残留 foo', !after.includes('foo'));

  fs.rmSync(tmpDir, { recursive: true });
}

// --- 测试 13：多行内容 ---
{
  const content = 'line1\nline2\nline3\n';
  const { result, count } = replaceInContent(content, 'line', 'row');
  test('多行替换', count === 3);
  test('多行结果', result === 'row1\nrow2\nrow3\n');
}

console.log(`\n=== /replace 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
