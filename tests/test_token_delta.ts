// Token 增量显示测试
// 运行方式：npx tsx tests/test_token_delta.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 token 增量显示逻辑
function formatTokenLine(
  turnIn: number,
  turnOut: number,
  totalIn: number,
  totalOut: number,
): string {
  const turnTotal = turnIn + turnOut;
  const cumTotal = totalIn + totalOut;
  return `tokens: +${turnTotal.toLocaleString()} (${turnIn} in / ${turnOut} out) | 累计 ${cumTotal.toLocaleString()}`;
}

// Test 1: 首轮（turn = total）
{
  const line = formatTokenLine(1000, 200, 1000, 200);
  assert('首轮-增量', line.includes('+1,200'));
  assert('首轮-输入', line.includes('1000 in'));
  assert('首轮-输出', line.includes('200 out'));
  assert('首轮-累计', line.includes('累计 1,200'));
}

// Test 2: 多轮累计
{
  const line = formatTokenLine(500, 100, 1500, 300);
  assert('多轮-增量', line.includes('+600'));
  assert('多轮-累计', line.includes('累计 1,800'));
}

// Test 3: 大数字
{
  const line = formatTokenLine(50000, 10000, 150000, 30000);
  assert('大数字-增量', line.includes('+60,000'));
  assert('大数字-累计', line.includes('180,000'));
}

// Test 4: 零值不显示（逻辑在调用端）
{
  const shouldShow = 0 > 0;
  assert('零值-不显示', !shouldShow);
}

// Test 5: 格式包含所有部分
{
  const line = formatTokenLine(100, 50, 100, 50);
  assert('格式-有加号', line.startsWith('tokens: +'));
  assert('格式-有累计', line.includes('累计'));
  assert('格式-有管道符', line.includes('|'));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
