/**
 * 测试：临时文件路径生成器
 *
 * 对应 Claude Code 的 tempfile.ts
 * 生成临时文件路径，支持内容哈希以获得稳定路径
 *
 * 运行方式：npx tsx tests/test_tempfile.ts
 */
import { generateTempFilePath } from '../src/infra/tempfile.js';
import { tmpdir } from 'os';
import { basename, dirname, extname } from 'path';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 默认参数
// ============================================================
{
  const path = generateTempFilePath();
  test('默认在 tmpdir', dirname(path) === tmpdir());
  test('默认前缀', basename(path).startsWith('claude-prompt-'));
  test('默认扩展名', extname(path) === '.md');
}

// ============================================================
// Test 2: 自定义前缀
// ============================================================
{
  const path = generateTempFilePath('my-prefix');
  test('自定义前缀', basename(path).startsWith('my-prefix-'));
}

// ============================================================
// Test 3: 自定义扩展名
// ============================================================
{
  const path = generateTempFilePath('test', '.json');
  test('自定义扩展名', extname(path) === '.json');
}

// ============================================================
// Test 4: 随机 UUID - 每次不同
// ============================================================
{
  const path1 = generateTempFilePath();
  const path2 = generateTempFilePath();
  test('随机路径不重复', path1 !== path2);
}

// ============================================================
// Test 5: contentHash - 相同内容相同路径
// ============================================================
{
  const path1 = generateTempFilePath('test', '.md', { contentHash: 'hello' });
  const path2 = generateTempFilePath('test', '.md', { contentHash: 'hello' });
  test('相同内容相同路径', path1 === path2);
}

// ============================================================
// Test 6: contentHash - 不同内容不同路径
// ============================================================
{
  const path1 = generateTempFilePath('test', '.md', { contentHash: 'hello' });
  const path2 = generateTempFilePath('test', '.md', { contentHash: 'world' });
  test('不同内容不同路径', path1 !== path2);
}

// ============================================================
// Test 7: contentHash - 哈希长度
// ============================================================
{
  const path = generateTempFilePath('test', '.md', { contentHash: 'hello' });
  const name = basename(path, '.md');
  const hash = name.replace('test-', '');
  test('哈希长度 16', hash.length === 16);
  test('哈希为十六进制', /^[0-9a-f]+$/.test(hash));
}

// ============================================================
// Test 8: 空扩展名
// ============================================================
{
  const path = generateTempFilePath('test', '');
  test('空扩展名', extname(path) === '');
}

// ============================================================
// Test 9: 路径格式
// ============================================================
{
  const path = generateTempFilePath('prefix', '.txt');
  test('路径包含前缀', path.includes('prefix-'));
  test('路径以扩展名结尾', path.endsWith('.txt'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nTempfile tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
