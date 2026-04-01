/**
 * 测试：/bench 命令 - 命令基准测试
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 计算统计数据 */
function calcStats(times: number[]): {
  avg: number;
  min: number;
  max: number;
  stddev: number;
  median: number;
} {
  if (times.length === 0) return { avg: 0, min: 0, max: 0, stddev: 0, median: 0 };

  const sorted = [...times].sort((a, b) => a - b);
  const sum = times.reduce((a, b) => a + b, 0);
  const avg = sum / times.length;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  const variance = times.reduce((s, t) => s + (t - avg) ** 2, 0) / times.length;
  const stddev = Math.sqrt(variance);

  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];

  return { avg, min, max, stddev, median };
}

/** 格式化时间 */
function formatDuration(ms: number): string {
  if (ms < 1) return `${(ms * 1000).toFixed(0)}μs`;
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/** 解析 bench 参数 */
function parseBenchArgs(arg: string): { iterations: number; command: string } | null {
  const trimmed = arg.trim();
  if (!trimmed) return null;

  // 尝试解析第一个 token 为数字
  const match = trimmed.match(/^(\d+)\s+(.+)/);
  if (match) {
    return {
      iterations: parseInt(match[1], 10),
      command: match[2],
    };
  }

  return {
    iterations: 3, // 默认 3 次
    command: trimmed,
  };
}

/** 生成柱状图行 */
function barLine(value: number, maxVal: number, width: number = 30): string {
  const barLen = maxVal > 0 ? Math.round((value / maxVal) * width) : 0;
  return '▓'.repeat(barLen) + '░'.repeat(width - barLen);
}

// --- 测试 1：基本统计 ---
{
  const stats = calcStats([100, 200, 300]);
  test('平均值', stats.avg === 200);
  test('最小值', stats.min === 100);
  test('最大值', stats.max === 300);
}

// --- 测试 2：标准差 ---
{
  const stats = calcStats([10, 10, 10]);
  test('相同值标准差为0', stats.stddev === 0);

  const stats2 = calcStats([0, 10]);
  test('标准差 > 0', stats2.stddev > 0);
}

// --- 测试 3：中位数（奇数） ---
{
  const stats = calcStats([1, 3, 5]);
  test('奇数中位数', stats.median === 3);
}

// --- 测试 4：中位数（偶数） ---
{
  const stats = calcStats([1, 2, 3, 4]);
  test('偶数中位数', stats.median === 2.5);
}

// --- 测试 5：空数组 ---
{
  const stats = calcStats([]);
  test('空数组平均', stats.avg === 0);
  test('空数组标准差', stats.stddev === 0);
}

// --- 测试 6：单值 ---
{
  const stats = calcStats([42]);
  test('单值平均', stats.avg === 42);
  test('单值中位数', stats.median === 42);
  test('单值标准差', stats.stddev === 0);
}

// --- 测试 7：格式化时间 ---
{
  test('微秒', formatDuration(0.5) === '500μs');
  test('毫秒', formatDuration(42.3) === '42.3ms');
  test('秒', formatDuration(1500) === '1.50s');
  test('整毫秒', formatDuration(1) === '1.0ms');
}

// --- 测试 8：解析参数 ---
{
  const r1 = parseBenchArgs('5 echo hello');
  test('解析次数', r1?.iterations === 5);
  test('解析命令', r1?.command === 'echo hello');
}

// --- 测试 9：默认次数 ---
{
  const r = parseBenchArgs('echo hello');
  test('默认3次', r?.iterations === 3);
  test('命令正确', r?.command === 'echo hello');
}

// --- 测试 10：空参数 ---
{
  const r = parseBenchArgs('');
  test('空返回null', r === null);
}

// --- 测试 11：柱状图行 ---
{
  const bar = barLine(50, 100, 20);
  test('柱状图长度', bar.length === 20);
  test('有填充', bar.includes('▓'));
  test('有空白', bar.includes('░'));

  const full = barLine(100, 100, 10);
  test('满柱', (full.match(/▓/g) || []).length === 10);

  const empty = barLine(0, 100, 10);
  test('空柱', (empty.match(/░/g) || []).length === 10);
}

// --- 测试 12：大数据集统计 ---
{
  const data = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const stats = calcStats(data);
  test('大集合平均', stats.avg === 55);
  test('大集合中位数', stats.median === 55);
  test('大集合最小', stats.min === 10);
  test('大集合最大', stats.max === 100);
}

// --- 测试 13：乱序数据 ---
{
  const stats = calcStats([50, 10, 30, 20, 40]);
  test('乱序中位数', stats.median === 30);
  test('乱序最小', stats.min === 10);
  test('乱序最大', stats.max === 50);
}

console.log(`\n=== /bench 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
