/**
 * 测试：路径安全工具
 *
 * 对应 Claude Code 的 path.ts（自包含部分）
 * 路径遍历检测 + 波浪号展开 + 配置键规范化
 *
 * 运行方式：npx tsx tests/test_path_utils.ts
 */
import {
  containsPathTraversal,
  expandPath,
  normalizePathForConfigKey,
  toRelativePath,
} from '../src/infra/path_utils.js';
import { homedir } from 'os';
import { resolve, normalize, relative } from 'path';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// containsPathTraversal
// ============================================================
{
  test('traversal ../', containsPathTraversal('../foo'));
  test('traversal /..', containsPathTraversal('/..'));
  test('traversal foo/../bar', containsPathTraversal('foo/../bar'));
  test('traversal foo/..', containsPathTraversal('foo/..'));
  test('traversal ..', containsPathTraversal('..'));
  test('traversal \\..\\', containsPathTraversal('foo\\..\\bar'));
  test('no traversal normal', !containsPathTraversal('foo/bar'));
  test('no traversal ...', !containsPathTraversal('...'));
  test('no traversal ..foo', !containsPathTraversal('..foo'));
  test('no traversal foo..', !containsPathTraversal('foo..'));
  test('no traversal a..b', !containsPathTraversal('a..b'));
  test('no traversal empty', !containsPathTraversal(''));
}

// ============================================================
// expandPath 波浪号
// ============================================================
{
  const home = homedir();
  test('expandPath ~', expandPath('~') === home.normalize('NFC'));
  test('expandPath ~/Documents', expandPath('~/Documents') === resolve(home, 'Documents').normalize('NFC'));
}

// ============================================================
// expandPath 绝对路径
// ============================================================
{
  test('expandPath 绝对', expandPath('/tmp/foo') === normalize('/tmp/foo').normalize('NFC'));
}

// ============================================================
// expandPath 相对路径
// ============================================================
{
  const base = '/project';
  test('expandPath 相对', expandPath('./src', base) === resolve(base, './src').normalize('NFC'));
  test('expandPath 相对无点', expandPath('src/main.ts', base) === resolve(base, 'src/main.ts').normalize('NFC'));
}

// ============================================================
// expandPath 空路径
// ============================================================
{
  const base = '/project';
  test('expandPath 空', expandPath('', base) === normalize(base).normalize('NFC'));
  test('expandPath 空格', expandPath('  ', base) === normalize(base).normalize('NFC'));
}

// ============================================================
// expandPath 安全检查
// ============================================================
{
  let caught = false;
  try { expandPath('/foo\0bar'); } catch { caught = true; }
  test('expandPath null 字节拒绝', caught);
}

{
  let caught = false;
  try { expandPath(42 as any); } catch { caught = true; }
  test('expandPath 非字符串拒绝', caught);
}

// ============================================================
// normalizePathForConfigKey
// ============================================================
{
  test('normalizeConfigKey 正斜杠', normalizePathForConfigKey('/foo/bar') === '/foo/bar');
  // 在 macOS/Linux 上反斜杠不是分隔符，normalize 不改变
  // 但在 Windows 上 normalize 会统一为 \，然后我们替换回 /
  const result = normalizePathForConfigKey('/foo/bar/baz');
  test('normalizeConfigKey 保持', result === '/foo/bar/baz');
}

// ============================================================
// toRelativePath
// ============================================================
{
  const cwd = process.cwd();
  const absInside = resolve(cwd, 'src/main.ts');
  const relResult = toRelativePath(absInside, cwd);
  test('toRelativePath 内部路径', relResult === relative(cwd, absInside));
  test('toRelativePath 不以..开头', !relResult.startsWith('..'));
}

{
  const cwd = '/project/src';
  const absOutside = '/other/path';
  test('toRelativePath 外部路径', toRelativePath(absOutside, cwd) === absOutside);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nPath utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
