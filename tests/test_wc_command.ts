/**
 * 测试：/wc 命令 - 文件统计（行数/词数/字符数）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 统计文本的行数、词数、字符数 */
function countText(content: string): { lines: number; words: number; chars: number; bytes: number } {
  if (content.length === 0) return { lines: 0, words: 0, chars: 0, bytes: 0 };

  const lines = content.split('\n').length;
  // 末尾有换行符时不多算
  const actualLines = content.endsWith('\n') ? lines - 1 : lines;

  const words = content.split(/\s+/).filter(w => w.length > 0).length;
  const chars = content.length;
  const bytes = Buffer.byteLength(content, 'utf-8');

  return { lines: actualLines, words, chars, bytes };
}

/** 统计文件 */
function countFile(filePath: string): { lines: number; words: number; chars: number; bytes: number } | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return countText(content);
  } catch {
    return null;
  }
}

/** 判断是否为文本文件（简单检测） */
function isTextFile(filePath: string): boolean {
  const textExts = new Set([
    '.ts', '.js', '.tsx', '.jsx', '.json', '.md', '.txt', '.html', '.css',
    '.scss', '.less', '.yaml', '.yml', '.xml', '.csv', '.py', '.rb', '.go',
    '.rs', '.java', '.c', '.cpp', '.h', '.hpp', '.sh', '.bash', '.zsh',
    '.toml', '.ini', '.cfg', '.conf', '.env', '.sql', '.graphql', '.vue',
    '.svelte', '.astro', '.swift', '.kt', '.scala',
  ]);
  const ext = path.extname(filePath).toLowerCase();
  return textExts.has(ext) || ext === '';
}

// 创建测试文件
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-wc-'));

// --- 测试 1：基本统计 ---
{
  const stats = countText('hello world\ngoodbye world\n');
  test('行数=2', stats.lines === 2);
  test('词数=4', stats.words === 4);
  test('字符数', stats.chars === 26);
}

// --- 测试 2：空文本 ---
{
  const stats = countText('');
  test('空行数', stats.lines === 0);
  test('空词数', stats.words === 0);
  test('空字符', stats.chars === 0);
}

// --- 测试 3：单行无换行 ---
{
  const stats = countText('hello');
  test('单行', stats.lines === 1);
  test('单词', stats.words === 1);
}

// --- 测试 4：多空格 ---
{
  const stats = countText('  hello   world  ');
  test('多空格词数', stats.words === 2);
}

// --- 测试 5：多行空行 ---
{
  const stats = countText('a\n\nb\n\nc\n');
  test('含空行', stats.lines === 5);
  test('含空行词数', stats.words === 3);
}

// --- 测试 6：中文文本 ---
{
  const stats = countText('你好世界\n');
  test('中文字节数 > 字符数', stats.bytes > stats.chars);
}

// --- 测试 7：文件统计 ---
{
  const fp = path.join(tmpDir, 'test.txt');
  fs.writeFileSync(fp, 'line one\nline two\nline three\n');
  const stats = countFile(fp);
  test('文件行数', stats?.lines === 3);
  test('文件词数', stats?.words === 6);
}

// --- 测试 8：不存在文件 ---
{
  const stats = countFile(path.join(tmpDir, 'nope.txt'));
  test('不存在返回null', stats === null);
}

// --- 测试 9：文本文件检测 ---
{
  test('.ts是文本', isTextFile('main.ts'));
  test('.js是文本', isTextFile('index.js'));
  test('.json是文本', isTextFile('package.json'));
  test('.md是文本', isTextFile('README.md'));
  test('.png非文本', !isTextFile('image.png'));
  test('.jpg非文本', !isTextFile('photo.jpg'));
  test('.zip非文本', !isTextFile('archive.zip'));
}

// --- 测试 10：Tab 和特殊空白 ---
{
  const stats = countText('a\tb\tc\n');
  test('tab分隔词数', stats.words === 3);
}

// --- 测试 11：只有换行 ---
{
  const stats = countText('\n\n\n');
  test('只有换行行数', stats.lines === 3);
  test('只有换行词数', stats.words === 0);
}

// --- 测试 12：大文件 ---
{
  const bigContent = ('word '.repeat(1000) + '\n').repeat(100);
  const stats = countText(bigContent);
  test('大文件行数', stats.lines === 100);
  test('大文件词数', stats.words === 100000);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /wc 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
