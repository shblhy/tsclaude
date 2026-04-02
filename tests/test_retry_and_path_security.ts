/**
 * 测试：重试延迟计算器 + 路径安全工具
 *
 * 对应 Claude Code 的 api/withRetry.ts (getRetryDelay)
 * 和 path.ts (containsPathTraversal, normalizePathForConfigKey)
 *
 * 运行方式：npx tsx tests/test_retry_and_path_security.ts
 */
import {
  getRetryDelay,
  BASE_DELAY_MS,
  containsPathTraversal,
  normalizePathForConfigKey,
} from '../src/infra/retry_and_path_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// getRetryDelay 基本指数退避
// ============================================================
{
  // attempt=1: baseDelay = 500 * 2^0 = 500, jitter ≤ 125, total ≤ 625
  const d1 = getRetryDelay(1);
  test('attempt1-最小值', d1 >= BASE_DELAY_MS);
  test('attempt1-最大值', d1 <= BASE_DELAY_MS * 1.25);
}

// ============================================================
// getRetryDelay 指数增长
// ============================================================
{
  // attempt=3: baseDelay = 500 * 2^2 = 2000, jitter ≤ 500, total ≤ 2500
  const d3 = getRetryDelay(3);
  test('attempt3-最小值', d3 >= 2000);
  test('attempt3-最大值', d3 <= 2500);
}

// ============================================================
// getRetryDelay 上限封顶
// ============================================================
{
  // attempt=20: baseDelay 远超默认上限 32000
  const d20 = getRetryDelay(20);
  test('attempt20-不超过上限', d20 <= 32000 * 1.25);
  test('attempt20-达到上限', d20 >= 32000);
}

// ============================================================
// getRetryDelay 自定义上限
// ============================================================
{
  const d = getRetryDelay(10, null, 5000);
  test('自定义上限', d <= 5000 * 1.25);
  test('自定义上限-达到', d >= 5000);
}

// ============================================================
// getRetryDelay retry-after header
// ============================================================
{
  // retry-after 覆盖指数退避
  const d = getRetryDelay(1, '10');
  test('retry-after=10s', d === 10000);
}

// ============================================================
// getRetryDelay retry-after 无效值
// ============================================================
{
  const d = getRetryDelay(1, 'invalid');
  // 无效值回退到指数退避
  test('retry-after 无效回退', d >= BASE_DELAY_MS && d <= BASE_DELAY_MS * 1.25);
}

// ============================================================
// getRetryDelay retry-after null
// ============================================================
{
  const d = getRetryDelay(1, null);
  test('retry-after null 回退', d >= BASE_DELAY_MS);
}

// ============================================================
// getRetryDelay 抖动随机性
// ============================================================
{
  // 多次调用应产生不同值（概率性测试）
  const results = new Set<number>();
  for (let i = 0; i < 20; i++) {
    results.add(getRetryDelay(3));
  }
  test('抖动随机性', results.size > 1);
}

// ============================================================
// containsPathTraversal 基本检测
// ============================================================
{
  test('简单 ../', containsPathTraversal('../secret') === true);
  test('中间 ../', containsPathTraversal('path/../secret') === true);
  test('末尾 ..', containsPathTraversal('path/..') === true);
  test('只有 ..', containsPathTraversal('..') === true);
}

// ============================================================
// containsPathTraversal 反斜杠
// ============================================================
{
  test('反斜杠 ..\\', containsPathTraversal('..\\secret') === true);
  test('中间反斜杠', containsPathTraversal('path\\..\\secret') === true);
}

// ============================================================
// containsPathTraversal 安全路径
// ============================================================
{
  test('正常路径', containsPathTraversal('src/utils/path.ts') === false);
  test('含..的文件名', containsPathTraversal('file..name.ts') === false);
  test('空字符串', containsPathTraversal('') === false);
  test('相对路径', containsPathTraversal('./src/main.ts') === false);
  test('绝对路径', containsPathTraversal('/usr/local/bin') === false);
}

// ============================================================
// containsPathTraversal 连续点
// ============================================================
{
  test('三个点', containsPathTraversal('.../secret') === false);
  test('四个点', containsPathTraversal('..../secret') === false);
}

// ============================================================
// normalizePathForConfigKey 基本
// ============================================================
{
  test('正斜杠不变', normalizePathForConfigKey('/usr/local/bin') === '/usr/local/bin');
}

// ============================================================
// normalizePathForConfigKey 反斜杠转换
// ============================================================
{
  test('反斜杠转正', normalizePathForConfigKey('C:\\Users\\test') === 'C:/Users/test');
  test('混合斜杠', normalizePathForConfigKey('C:\\Users/test\\file') === 'C:/Users/test/file');
}

// ============================================================
// normalizePathForConfigKey . 和 .. 解析
// ============================================================
{
  // normalize 会解析 . 和 .. 段
  const r = normalizePathForConfigKey('/a/b/../c');
  test('解析 ..', r === '/a/c');
  const r2 = normalizePathForConfigKey('/a/./b');
  test('解析 .', r2 === '/a/b');
}

// ============================================================
// normalizePathForConfigKey 空字符串
// ============================================================
{
  test('空字符串', normalizePathForConfigKey('') === '.');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nRetry & Path Security tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
