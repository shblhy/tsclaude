/**
 * 测试：/tree 命令 - 目录树结构
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 默认忽略的目录 */
const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.vscode', '.idea', '__pycache__',
  'dist', 'build', '.next', '.cache', 'coverage',
]);

/** 生成目录树 */
function buildTree(
  dirPath: string,
  prefix: string = '',
  maxDepth: number = 3,
  currentDepth: number = 0,
): string[] {
  if (currentDepth >= maxDepth) return [];

  const lines: string[] = [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }

  // 排序：目录在前，文件在后
  entries.sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  // 过滤隐藏文件和忽略目录
  entries = entries.filter(e => {
    if (e.name.startsWith('.') && e.isDirectory()) return false;
    if (e.isDirectory() && IGNORE_DIRS.has(e.name)) return false;
    return true;
  });

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const isLast = i === entries.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const childPrefix = isLast ? '    ' : '│   ';

    if (entry.isDirectory()) {
      lines.push(`${prefix}${connector}${entry.name}/`);
      const children = buildTree(
        path.join(dirPath, entry.name),
        prefix + childPrefix,
        maxDepth,
        currentDepth + 1,
      );
      lines.push(...children);
    } else {
      lines.push(`${prefix}${connector}${entry.name}`);
    }
  }

  return lines;
}

// 创建测试目录结构
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-tree-'));
fs.mkdirSync(path.join(tmpDir, 'src'));
fs.mkdirSync(path.join(tmpDir, 'src', 'utils'));
fs.mkdirSync(path.join(tmpDir, 'tests'));
fs.mkdirSync(path.join(tmpDir, 'node_modules'));
fs.mkdirSync(path.join(tmpDir, '.git'));
fs.writeFileSync(path.join(tmpDir, 'src', 'main.ts'), '');
fs.writeFileSync(path.join(tmpDir, 'src', 'utils', 'helper.ts'), '');
fs.writeFileSync(path.join(tmpDir, 'tests', 'test.ts'), '');
fs.writeFileSync(path.join(tmpDir, 'package.json'), '{}');

// --- 测试 1：基本结构 ---
{
  const tree = buildTree(tmpDir);
  test('有输出', tree.length > 0);
  test('包含 src/', tree.some(l => l.includes('src/')));
  test('包含 main.ts', tree.some(l => l.includes('main.ts')));
  test('包含 package.json', tree.some(l => l.includes('package.json')));
}

// --- 测试 2：忽略 node_modules ---
{
  const tree = buildTree(tmpDir);
  test('忽略 node_modules', !tree.some(l => l.includes('node_modules')));
  test('忽略 .git', !tree.some(l => l.includes('.git')));
}

// --- 测试 3：深度限制 ---
{
  const tree1 = buildTree(tmpDir, '', 1);
  test('深度1无子目录内容', !tree1.some(l => l.includes('main.ts')));

  const tree2 = buildTree(tmpDir, '', 2);
  test('深度2有子目录内容', tree2.some(l => l.includes('main.ts')));
}

// --- 测试 4：嵌套目录 ---
{
  const tree = buildTree(tmpDir, '', 3);
  test('嵌套 helper.ts', tree.some(l => l.includes('helper.ts')));
}

// --- 测试 5：目录在前 ---
{
  const tree = buildTree(tmpDir);
  const srcIdx = tree.findIndex(l => l.includes('src/'));
  const pkgIdx = tree.findIndex(l => l.includes('package.json'));
  test('目录排在文件前', srcIdx < pkgIdx);
}

// --- 测试 6：树形连接符 ---
{
  const tree = buildTree(tmpDir);
  test('有 ├── ', tree.some(l => l.includes('├── ')));
  test('有 └── ', tree.some(l => l.includes('└── ')));
}

// --- 测试 7：空目录 ---
{
  const emptyDir = path.join(tmpDir, 'empty');
  fs.mkdirSync(emptyDir);
  const tree = buildTree(emptyDir);
  test('空目录无输出', tree.length === 0);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /tree 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
