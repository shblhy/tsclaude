/**
 * 测试：/chart 命令 - ASCII 数据可视化
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 水平柱状图 */
function barChart(
  data: Array<{ label: string; value: number }>,
  maxWidth: number = 40,
): string[] {
  if (data.length === 0) return [];

  const maxVal = Math.max(...data.map(d => d.value));
  const maxLabelLen = Math.max(...data.map(d => d.label.length));
  const lines: string[] = [];

  for (const item of data) {
    const barLen = maxVal > 0 ? Math.round((item.value / maxVal) * maxWidth) : 0;
    const bar = '█'.repeat(barLen);
    const label = item.label.padEnd(maxLabelLen);
    lines.push(`  ${label} │ ${bar} ${item.value}`);
  }

  return lines;
}

/** 迷你折线图（sparkline） */
function sparkline(values: number[]): string {
  if (values.length === 0) return '';
  const chars = '▁▂▃▄▅▆▇█';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;

  return values.map(v => {
    if (range === 0) return chars[4]; // 中间值
    const idx = Math.round(((v - min) / range) * (chars.length - 1));
    return chars[idx];
  }).join('');
}

/** 解析 label:value 格式 */
function parseBarData(args: string): Array<{ label: string; value: number }> {
  const pairs = args.trim().split(/\s+/);
  const data: Array<{ label: string; value: number }> = [];
  for (const pair of pairs) {
    const [label, valStr] = pair.split(':');
    if (label && valStr) {
      const value = parseFloat(valStr);
      if (!isNaN(value)) {
        data.push({ label, value });
      }
    }
  }
  return data;
}

/** 解析逗号分隔数值 */
function parseSparkData(args: string): number[] {
  return args.split(',')
    .map(s => parseFloat(s.trim()))
    .filter(n => !isNaN(n));
}

// --- 测试 1：基本柱状图 ---
{
  const data = [
    { label: 'JS', value: 10 },
    { label: 'TS', value: 20 },
    { label: 'Go', value: 15 },
  ];
  const lines = barChart(data);
  test('有输出', lines.length === 3);
  test('包含标签', lines[0].includes('JS'));
  test('包含值', lines[1].includes('20'));
  test('包含柱体', lines[1].includes('█'));
}

// --- 测试 2：最大值柱最长 ---
{
  const data = [
    { label: 'A', value: 10 },
    { label: 'B', value: 50 },
  ];
  const lines = barChart(data, 40);
  // B 的柱体应该最长（40个字符）
  const bBars = (lines[1].match(/█/g) || []).length;
  test('最大值柱长40', bBars === 40);
  const aBars = (lines[0].match(/█/g) || []).length;
  test('比例正确', aBars === 8); // 10/50 * 40 = 8
}

// --- 测试 3：空数据 ---
{
  const lines = barChart([]);
  test('空数据无输出', lines.length === 0);
}

// --- 测试 4：单项 ---
{
  const data = [{ label: 'Only', value: 100 }];
  const lines = barChart(data, 20);
  test('单项有输出', lines.length === 1);
  const bars = (lines[0].match(/█/g) || []).length;
  test('单项满柱', bars === 20);
}

// --- 测试 5：零值 ---
{
  const data = [
    { label: 'Zero', value: 0 },
    { label: 'Ten', value: 10 },
  ];
  const lines = barChart(data, 20);
  const zeroBars = (lines[0].match(/█/g) || []).length;
  test('零值无柱', zeroBars === 0);
}

// --- 测试 6：基本 sparkline ---
{
  const result = sparkline([1, 2, 3, 4, 5]);
  test('sparkline 有输出', result.length === 5);
  test('最小值最低字符', result[0] === '▁');
  test('最大值最高字符', result[4] === '█');
}

// --- 测试 7：相同值 sparkline ---
{
  const result = sparkline([5, 5, 5, 5]);
  test('相同值长度', result.length === 4);
  // 全相同时用中间字符
  test('相同值统一', new Set(result.split('')).size === 1);
}

// --- 测试 8：空 sparkline ---
{
  const result = sparkline([]);
  test('空 sparkline', result === '');
}

// --- 测试 9：两值 sparkline ---
{
  const result = sparkline([0, 100]);
  test('两值首低', result[0] === '▁');
  test('两值尾高', result[1] === '█');
}

// --- 测试 10：解析 bar 数据 ---
{
  const data = parseBarData('JS:10 TS:20 Go:15');
  test('解析3项', data.length === 3);
  test('标签正确', data[0].label === 'JS');
  test('值正确', data[0].value === 10);
}

// --- 测试 11：解析 bar 无效数据 ---
{
  const data = parseBarData('bad data JS:10');
  test('跳过无效', data.length === 1);
  test('保留有效', data[0].label === 'JS');
}

// --- 测试 12：解析 spark 数据 ---
{
  const data = parseSparkData('1,2,3,4,5');
  test('解析5个数', data.length === 5);
  test('值正确', data[2] === 3);
}

// --- 测试 13：解析 spark 有空格 ---
{
  const data = parseSparkData('1, 2, 3');
  test('处理空格', data.length === 3);
}

// --- 测试 14：标签对齐 ---
{
  const data = [
    { label: 'Short', value: 10 },
    { label: 'VeryLongLabel', value: 20 },
  ];
  const lines = barChart(data);
  // 两行的 │ 应该在相同位置
  const pos0 = lines[0].indexOf('│');
  const pos1 = lines[1].indexOf('│');
  test('标签对齐', pos0 === pos1);
}

// --- 测试 15：小数值 ---
{
  const data = [
    { label: 'A', value: 0.5 },
    { label: 'B', value: 1.0 },
  ];
  const lines = barChart(data, 20);
  test('小数有输出', lines.length === 2);
  test('小数值显示', lines[0].includes('0.5'));
}

console.log(`\n=== /chart 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
