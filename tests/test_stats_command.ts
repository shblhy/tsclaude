/**
 * 测试：/stats 命令 - 代码统计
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

/** 语言映射 */
const EXT_LANG: Record<string, string> = {
  '.ts': 'TypeScript', '.tsx': 'TypeScript (JSX)',
  '.js': 'JavaScript', '.jsx': 'JavaScript (JSX)',
  '.py': 'Python', '.go': 'Go', '.rs': 'Rust',
  '.java': 'Java', '.c': 'C', '.cpp': 'C++', '.h': 'C/C++ Header',
  '.css': 'CSS', '.html': 'HTML', '.json': 'JSON',
  '.md': 'Markdown', '.yaml': 'YAML', '.yml': 'YAML',
  '.sh': 'Shell', '.sql': 'SQL', '.xml': 'XML',
};

/** 应忽略的目录 */
const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', '.tsclaude']);

/** 递归统计文件 */
function collectFiles(dir: string, result: Array<{ path: string; ext: string; lines: number }>, depth = 0): void {
  if (depth > 10) return;
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch { return; }
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.isDirectory()) continue;
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, result, depth + 1);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (!ext) continue;
      try {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const lines = content.split('\n').length;
        result.push({ path: fullPath, ext, lines });
      } catch { /* skip binary/unreadable */ }
    }
  }
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-stats-'));
fs.writeFileSync(path.join(tmpDir, 'main.ts'), 'const x = 1;\nconst y = 2;\nconst z = 3;\n');
fs.writeFileSync(path.join(tmpDir, 'util.ts'), 'export function add(a: number, b: number) {\n  return a + b;\n}\n');
fs.writeFileSync(path.join(tmpDir, 'style.css'), 'body { margin: 0; }\n');
fs.writeFileSync(path.join(tmpDir, 'readme.md'), '# Test\nHello\n');
fs.mkdirSync(path.join(tmpDir, 'node_modules'));
fs.writeFileSync(path.join(tmpDir, 'node_modules', 'skip.js'), 'should be ignored');

// --- 测试 1：收集文件 ---
{
  const files: Array<{ path: string; ext: string; lines: number }> = [];
  collectFiles(tmpDir, files);
  test('收集文件数', files.length === 4);
}

// --- 测试 2：忽略 node_modules ---
{
  const files: Array<{ path: string; ext: string; lines: number }> = [];
  collectFiles(tmpDir, files);
  const hasNodeModules = files.some(f => f.path.includes('node_modules'));
  test('忽略 node_modules', !hasNodeModules);
}

// --- 测试 3：行数统计 ---
{
  const files: Array<{ path: string; ext: string; lines: number }> = [];
  collectFiles(tmpDir, files);
  const tsFiles = files.filter(f => f.ext === '.ts');
  const totalLines = tsFiles.reduce((sum, f) => sum + f.lines, 0);
  test('TypeScript 行数', totalLines === 8); // 4+4=8 (trailing \n creates empty last element)
}

// --- 测试 4：语言映射 ---
{
  test('.ts → TypeScript', EXT_LANG['.ts'] === 'TypeScript');
  test('.py → Python', EXT_LANG['.py'] === 'Python');
  test('.unknown 无映射', EXT_LANG['.xyz'] === undefined);
}

// --- 测试 5：按扩展名分组 ---
{
  const files: Array<{ path: string; ext: string; lines: number }> = [];
  collectFiles(tmpDir, files);
  const groups = new Map<string, { count: number; lines: number }>();
  for (const f of files) {
    const g = groups.get(f.ext) ?? { count: 0, lines: 0 };
    g.count++;
    g.lines += f.lines;
    groups.set(f.ext, g);
  }
  test('.ts 文件数', groups.get('.ts')?.count === 2);
  test('.css 文件数', groups.get('.css')?.count === 1);
  test('.md 文件数', groups.get('.md')?.count === 1);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /stats 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
