/**
 * 测试：Token Budget 解析与 ContentArray 插入
 *
 * tokenBudget: 解析 "+500k", "use 2M tokens" 等 token 预算表达式
 * contentArray: 在 content 数组的 tool_result 后插入块
 *
 * 运行方式：npx tsx tests/test_token_budget_and_content_array.ts
 */
import {
  parseTokenBudget,
  findTokenBudgetPositions,
  getBudgetContinuationMessage,
} from '../src/infra/token_budget.js';
import { insertBlockAfterToolResults } from '../src/infra/content_array.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// parseTokenBudget - 简写开头
// ============================================================
{
  test('budget +500k', parseTokenBudget('+500k') === 500_000);
  test('budget +2m', parseTokenBudget('+2m') === 2_000_000);
  test('budget +1.5M', parseTokenBudget('+1.5M') === 1_500_000);
  test('budget +1b', parseTokenBudget('+1b') === 1_000_000_000);
  test('budget 前有空格', parseTokenBudget('  +500k') === 500_000);
}

// ============================================================
// parseTokenBudget - 简写结尾
// ============================================================
{
  test('budget 结尾 +500k', parseTokenBudget('do something +500k') === 500_000);
  test('budget 结尾带句号', parseTokenBudget('do something +500k.') === 500_000);
  test('budget 结尾带空格', parseTokenBudget('do something +500k ') === 500_000);
}

// ============================================================
// parseTokenBudget - 详细格式
// ============================================================
{
  test('budget use 500k tokens', parseTokenBudget('please use 500k tokens') === 500_000);
  test('budget spend 2M tokens', parseTokenBudget('spend 2M tokens here') === 2_000_000);
  test('budget use 1.5m token', parseTokenBudget('use 1.5m token') === 1_500_000);
}

// ============================================================
// parseTokenBudget - 不匹配
// ============================================================
{
  test('budget 不匹配普通文本', parseTokenBudget('hello world') === null);
  test('budget 不匹配中间 +500k', parseTokenBudget('foo +500k bar') === null);
  test('budget 不匹配空字符串', parseTokenBudget('') === null);
}

// ============================================================
// findTokenBudgetPositions
// ============================================================
{
  const pos = findTokenBudgetPositions('+500k');
  test('positions 开头', pos.length >= 1);
  test('positions 开头起始', pos[0]?.start === 0);
}

{
  const pos = findTokenBudgetPositions('do something +500k');
  test('positions 结尾', pos.length >= 1);
}

{
  const pos = findTokenBudgetPositions('use 500k tokens');
  test('positions verbose', pos.length >= 1);
}

{
  const pos = findTokenBudgetPositions('hello world');
  test('positions 不匹配', pos.length === 0);
}

// ============================================================
// getBudgetContinuationMessage
// ============================================================
{
  const msg = getBudgetContinuationMessage(50, 250_000, 500_000);
  test('continuation 包含百分比', msg.includes('50%'));
  test('continuation 包含 token 数', msg.includes('250,000'));
  test('continuation 包含预算', msg.includes('500,000'));
  test('continuation 包含继续指令', msg.includes('Keep working'));
}

// ============================================================
// insertBlockAfterToolResults - 有 tool_result
// ============================================================
{
  const content: unknown[] = [
    { type: 'text', text: 'hello' },
    { type: 'tool_result', content: 'result1' },
    { type: 'text', text: 'world' },
  ];
  const block = { type: 'text', text: 'inserted' };
  insertBlockAfterToolResults(content, block);
  test('insert 在 tool_result 后', (content[2] as any).text === 'inserted');
  test('insert 保持长度', content.length === 4);
}

// ============================================================
// insertBlockAfterToolResults - 多个 tool_result
// ============================================================
{
  const content: unknown[] = [
    { type: 'tool_result', content: 'r1' },
    { type: 'tool_result', content: 'r2' },
    { type: 'text', text: 'after' },
  ];
  const block = { type: 'text', text: 'inserted' };
  insertBlockAfterToolResults(content, block);
  test('insert 在最后 tool_result 后', (content[2] as any).text === 'inserted');
}

// ============================================================
// insertBlockAfterToolResults - 插入位置是末尾时追加延续块
// ============================================================
{
  const content: unknown[] = [
    { type: 'text', text: 'hello' },
    { type: 'tool_result', content: 'result' },
  ];
  const block = { type: 'cache_control', data: 'x' };
  insertBlockAfterToolResults(content, block);
  test('末尾追加延续', content.length === 4);
  test('延续块是 text', (content[3] as any).type === 'text');
}

// ============================================================
// insertBlockAfterToolResults - 无 tool_result
// ============================================================
{
  const content: unknown[] = [
    { type: 'text', text: 'hello' },
    { type: 'text', text: 'world' },
  ];
  const block = { type: 'text', text: 'inserted' };
  insertBlockAfterToolResults(content, block);
  test('无 tool_result 在倒数第二位插入', (content[1] as any).text === 'inserted');
  test('无 tool_result 长度', content.length === 3);
}

// ============================================================
// insertBlockAfterToolResults - 空数组
// ============================================================
{
  const content: unknown[] = [];
  const block = { type: 'text', text: 'inserted' };
  insertBlockAfterToolResults(content, block);
  test('空数组插入', content.length === 1);
  test('空数组插入值', (content[0] as any).text === 'inserted');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nToken Budget + ContentArray tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
