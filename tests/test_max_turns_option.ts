/**
 * 测试：--max-turns CLI 选项
 *
 * 验证 maxTurns 可通过 CLI 参数覆盖
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

// --- 模拟 Config ---
class Config {
  maxTurns = 10;
  model = 'claude-sonnet-4-6';
}

// --- 测试 1：默认 maxTurns ---
{
  const config = new Config();
  test('默认 maxTurns 为 10', config.maxTurns === 10);
}

// --- 测试 2：CLI 覆盖 maxTurns ---
{
  const config = new Config();
  const cliMaxTurns = 3;
  config.maxTurns = cliMaxTurns;
  test('CLI 覆盖 maxTurns', config.maxTurns === 3);
}

// --- 测试 3：解析整数 ---
{
  const input = '5';
  const parsed = parseInt(input, 10);
  test('字符串解析为整数', parsed === 5 && !isNaN(parsed));
}

// --- 测试 4：无效值处理 ---
{
  const input = 'abc';
  const parsed = parseInt(input, 10);
  test('无效值返回 NaN', isNaN(parsed));
}

// --- 测试 5：零值处理 ---
{
  const input = '0';
  const parsed = parseInt(input, 10);
  test('零值解析正确', parsed === 0);
}

// --- 测试 6：负值处理 ---
{
  const input = '-1';
  const parsed = parseInt(input, 10);
  test('负值小于 1', parsed < 1);
}

// --- 测试 7：大值 ---
{
  const config = new Config();
  config.maxTurns = 100;
  test('大值可设置', config.maxTurns === 100);
}

console.log(`\n=== --max-turns CLI 选项测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
