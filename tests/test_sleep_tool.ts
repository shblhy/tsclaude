/**
 * 测试：SleepTool - 等待工具
 *
 * 对应 Claude Code 的 SleepTool
 * 让 AI 能等待指定时间（用于等待后台进程、限速等场景）
 *
 * 运行方式：npx tsx tests/test_sleep_tool.ts
 */
import { SleepTool } from '../src/tools/sleep_tool.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 工具基本属性
// ============================================================
{
  const tool = new SleepTool();
  test('name 正确', tool.name === 'Sleep');
  test('description 非空', tool.description.length > 0);
  test('isReadOnly', tool.isReadOnly() === true);
  test('isConcurrencySafe', tool.isConcurrencySafe() === true);
}

// ============================================================
// Test 2: inputSchema 包含必要字段
// ============================================================
{
  const tool = new SleepTool();
  const schema = tool.inputSchema as any;
  test('schema 有 seconds', 'properties' in schema && 'seconds' in schema.properties);
  test('seconds 是必需的', Array.isArray(schema.required) && schema.required.includes('seconds'));
}

// ============================================================
// Test 3: 正常执行等待
// ============================================================
(async () => {
  await (async () => {
    const tool = new SleepTool();
    const start = Date.now();
    const result = await tool.executeAsync({ seconds: 0.1 });
    const elapsed = Date.now() - start;
    test('等待 0.1s 实际等待', elapsed >= 80);
    test('等待 0.1s 不超时', elapsed < 500);
    test('结果不是错误', result.isError === false);
    test('结果包含等待时间', result.content.includes('0.1'));
  })();

// ============================================================
// Test 4: 最大等待时间限制
// ============================================================
{
  const tool = new SleepTool();
  const result = tool.execute({ seconds: 999 });
  test('超过上限返回错误', result.isError === true);
  test('错误提示包含上限', result.content.includes('300'));
}

// ============================================================
// Test 5: 无效参数
// ============================================================
{
  const tool = new SleepTool();
  const result = tool.execute({ seconds: -1 });
  test('负数返回错误', result.isError === true);

  const result2 = tool.execute({ seconds: 0 });
  test('零秒返回错误', result2.isError === true);
}

// ============================================================
// Test 6: 非数字参数
// ============================================================
{
  const tool = new SleepTool();
  const result = tool.execute({ seconds: 'abc' });
  test('非数字返回错误', result.isError === true);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nSleep tool tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
})();
