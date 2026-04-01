/**
 * 测试：/count 命令 - 代码行数统计（简化 cloc）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 语言到扩展名映射 */
const LANG_MAP: Record<string, string> = {
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript (JSX)',
  '.js': 'JavaScript',
  '.jsx': 'JavaScript (JSX)',
  '.py': 'Python',
  '.go': 'Go',
  '.rs': 'Rust',
  '.java': 'Java',
  '.c': 'C',
  '.cpp': 'C++',
  '.h': 'C/C++ Header',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.html': 'HTML',
  '.json': 'JSON',
  '.yaml': 'YAML',
  '.yml': 'YAML',
  '.md': 'Markdown',
  '.sql': 'SQL',
  '.sh': 'Shell',
  '.vue': 'Vue',
  '.svelte': 'Svelte',
};

/** 获取语言名 */
function getLang(ext: string): string {
  return LANG_MAP[ext.toLowerCase()] || ext || '(other)';
}

/** 统计单文件行数 */
function countLines(content: string, ext: string): {
  code: number;
  comment: number;
  blank: number;
} {
  const lines = content.split('\n');
  let code = 0, comment = 0, blank = 0;
  let inBlockComment = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '') {
      blank++;
      continue;
    }

    // 块注释处理（C-style: /* */ ）
    if (inBlockComment) {
      comment++;
      if (trimmed.includes('*/')) inBlockComment = false;
      continue;
    }

    if (trimmed.startsWith('/*')) {
      comment++;
      if (!trimmed.includes('*/')) inBlockComment = true;
      continue;
    }

    // 行注释
    const commentPrefixes = ['//', '#', '--'];
    const isLineComment = commentPrefixes.some(p => trimmed.startsWith(p));
    // JSON/HTML/CSS 没有单行注释用 // 的标准方式，但简化处理
    if (isLineComment && !['.json', '.html', '.css'].includes(ext)) {
      comment++;
      continue;
    }

    code++;
  }

  return { code, comment, blank };
}

interface LangStats {
  lang: string;
  files: number;
  code: number;
  comment: number;
  blank: number;
}

/** 汇总统计 */
function aggregateStats(
  entries: Array<{ ext: string; code: number; comment: number; blank: number }>,
): LangStats[] {
  const map = new Map<string, LangStats>();

  for (const entry of entries) {
    const lang = getLang(entry.ext);
    const existing = map.get(lang) || { lang, files: 0, code: 0, comment: 0, blank: 0 };
    existing.files++;
    existing.code += entry.code;
    existing.comment += entry.comment;
    existing.blank += entry.blank;
    map.set(lang, existing);
  }

  return [...map.values()].sort((a, b) => b.code - a.code);
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-count-'));

// --- 测试 1：基本行数统计 ---
{
  const content = 'const x = 1;\n// comment\n\nconst y = 2;\n';
  const result = countLines(content, '.ts');
  test('代码行', result.code === 2);
  test('注释行', result.comment === 1);
  test('空行', result.blank === 2); // 空行 + 尾部换行产生的空行
}

// --- 测试 2：全注释 ---
{
  const content = '// line 1\n// line 2\n// line 3\n';
  const result = countLines(content, '.ts');
  test('全注释代码=0', result.code === 0);
  test('全注释', result.comment === 3);
}

// --- 测试 3：全空行 ---
{
  const content = '\n\n\n';
  const result = countLines(content, '.ts');
  test('全空代码=0', result.code === 0);
  test('全空行', result.blank === 4); // 3 newlines split into 4 segments, all blank
}

// --- 测试 4：块注释 ---
{
  const content = '/*\n * block\n */\ncode();\n';
  const result = countLines(content, '.ts');
  test('块注释', result.comment === 3);
  test('块注释后代码', result.code === 1);
}

// --- 测试 5：Python 注释 ---
{
  const content = '# comment\nx = 1\n# another\n';
  const result = countLines(content, '.py');
  test('Python 注释', result.comment === 2);
  test('Python 代码', result.code === 1);
}

// --- 测试 6：空内容 ---
{
  const result = countLines('', '.ts');
  test('空内容', result.code === 0 && result.comment === 0 && result.blank === 1);
}

// --- 测试 7：语言映射 ---
{
  test('.ts 映射', getLang('.ts') === 'TypeScript');
  test('.py 映射', getLang('.py') === 'Python');
  test('.go 映射', getLang('.go') === 'Go');
  test('未知扩展', getLang('.xyz') === '.xyz');
}

// --- 测试 8：汇总统计 ---
{
  const entries = [
    { ext: '.ts', code: 100, comment: 20, blank: 10 },
    { ext: '.ts', code: 50, comment: 5, blank: 5 },
    { ext: '.js', code: 30, comment: 3, blank: 2 },
  ];
  const result = aggregateStats(entries);
  test('汇总2种语言', result.length === 2);
  test('TS 代码合计', result[0].code === 150);
  test('TS 文件数', result[0].files === 2);
  test('按代码行排序', result[0].code >= result[1].code);
}

// --- 测试 9：实际文件 ---
{
  const tsContent = '// header\nconst a = 1;\nconst b = 2;\n\n';
  fs.writeFileSync(path.join(tmpDir, 'test.ts'), tsContent);
  const content = fs.readFileSync(path.join(tmpDir, 'test.ts'), 'utf-8');
  const result = countLines(content, '.ts');
  test('文件代码行', result.code === 2);
  test('文件注释行', result.comment === 1);
}

// --- 测试 10：Shell 注释 ---
{
  const content = '#!/bin/bash\n# comment\necho hello\n';
  const result = countLines(content, '.sh');
  test('Shell 注释', result.comment === 2);
  test('Shell 代码', result.code === 1);
}

// --- 测试 11：JSON 无注释 ---
{
  const content = '{\n  "key": "value"\n}\n';
  const result = countLines(content, '.json');
  test('JSON 全是代码', result.code === 3);
  test('JSON 无注释', result.comment === 0);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /count 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
