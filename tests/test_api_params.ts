/**
 * 测试：温度/参数控制
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** API 参数解析和验证 */
function parseApiParam(key: string, value: string): { valid: boolean; parsed?: number; error?: string } {
  const num = parseFloat(value);
  if (isNaN(num)) return { valid: false, error: `无效数值: ${value}` };

  switch (key) {
    case 'temperature':
      if (num < 0 || num > 1) return { valid: false, error: 'temperature 范围: 0-1' };
      return { valid: true, parsed: num };
    case 'top_p':
      if (num < 0 || num > 1) return { valid: false, error: 'top_p 范围: 0-1' };
      return { valid: true, parsed: num };
    case 'max_tokens':
      if (num < 1 || num > 128000 || !Number.isInteger(num)) return { valid: false, error: 'max_tokens 范围: 1-128000（整数）' };
      return { valid: true, parsed: num };
    default:
      return { valid: false, error: `未知参数: ${key}` };
  }
}

// --- 测试 1：temperature 验证 ---
{
  test('temp 0', parseApiParam('temperature', '0').valid);
  test('temp 0.5', parseApiParam('temperature', '0.5').valid);
  test('temp 1', parseApiParam('temperature', '1').valid);
  test('temp 1.5 无效', !parseApiParam('temperature', '1.5').valid);
  test('temp -0.1 无效', !parseApiParam('temperature', '-0.1').valid);
  test('temp abc 无效', !parseApiParam('temperature', 'abc').valid);
}

// --- 测试 2：top_p 验证 ---
{
  test('top_p 0', parseApiParam('top_p', '0').valid);
  test('top_p 0.9', parseApiParam('top_p', '0.9').valid);
  test('top_p 2 无效', !parseApiParam('top_p', '2').valid);
}

// --- 测试 3：max_tokens 验证 ---
{
  test('max_tokens 1000', parseApiParam('max_tokens', '1000').valid);
  test('max_tokens 128000', parseApiParam('max_tokens', '128000').valid);
  test('max_tokens 0 无效', !parseApiParam('max_tokens', '0').valid);
  test('max_tokens 浮点 无效', !parseApiParam('max_tokens', '1000.5').valid);
  test('max_tokens 200000 无效', !parseApiParam('max_tokens', '200000').valid);
}

// --- 测试 4：未知参数 ---
{
  test('unknown 无效', !parseApiParam('unknown', '1').valid);
  test('error 包含参数名', parseApiParam('unknown', '1').error?.includes('unknown') === true);
}

// --- 测试 5：解析值 ---
{
  test('解析 0.7', parseApiParam('temperature', '0.7').parsed === 0.7);
  test('解析 4096', parseApiParam('max_tokens', '4096').parsed === 4096);
}

console.log(`\n=== 温度/参数控制测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
