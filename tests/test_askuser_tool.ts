/**
 * 测试：AskUser 工具 - AI 主动提问
 *
 * 对应 Claude Code 的 AskUserQuestionTool
 * 让 AI 能在需要时主动向用户提问，获取选择或自由输入
 *
 * 运行方式：npx tsx tests/test_askuser_tool.ts
 */
import * as assert from 'node:assert';

// 模拟工具的核心逻辑
import { AskUserTool } from '../src/tools/askuser_tool.js';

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
  const tool = new AskUserTool();
  test('name 正确', tool.name === 'AskUser');
  test('description 非空', tool.description.length > 0);
  test('isReadOnly', tool.isReadOnly() === true);
  test('isConcurrencySafe', tool.isConcurrencySafe() === false);
}

// ============================================================
// Test 2: inputSchema 包含必要字段
// ============================================================
{
  const tool = new AskUserTool();
  const schema = tool.inputSchema as any;
  test('schema 有 question', 'properties' in schema && 'question' in schema.properties);
  test('schema 有 options', 'properties' in schema && 'options' in schema.properties);
  test('question 是必需的', Array.isArray(schema.required) && schema.required.includes('question'));
}

// ============================================================
// Test 3: formatQuestion 方法
// ============================================================
{
  const tool = new AskUserTool();

  // 无选项
  const q1 = tool.formatQuestion('What language?', undefined);
  test('无选项格式', q1.includes('What language?'));

  // 有选项
  const q2 = tool.formatQuestion('Pick a color:', [
    { label: 'Red', value: 'red' },
    { label: 'Blue', value: 'blue' },
    { label: 'Green', value: 'green' },
  ]);
  test('有选项格式-包含问题', q2.includes('Pick a color:'));
  test('有选项格式-包含选项1', q2.includes('1)'));
  test('有选项格式-包含 Red', q2.includes('Red'));
  test('有选项格式-包含 Blue', q2.includes('Blue'));
  test('有选项格式-包含 Green', q2.includes('Green'));
}

// ============================================================
// Test 4: parseAnswer 方法 - 数字选择
// ============================================================
{
  const tool = new AskUserTool();
  const options = [
    { label: 'Red', value: 'red' },
    { label: 'Blue', value: 'blue' },
  ];

  test('选择1返回red', tool.parseAnswer('1', options) === 'red');
  test('选择2返回blue', tool.parseAnswer('2', options) === 'blue');
  test('超出范围返回原文', tool.parseAnswer('3', options) === '3');
}

// ============================================================
// Test 5: parseAnswer 方法 - 标签匹配
// ============================================================
{
  const tool = new AskUserTool();
  const options = [
    { label: 'TypeScript', value: 'ts' },
    { label: 'JavaScript', value: 'js' },
  ];

  test('标签匹配-不区分大小写', tool.parseAnswer('typescript', options) === 'ts');
  test('标签匹配-精确', tool.parseAnswer('TypeScript', options) === 'ts');
}

// ============================================================
// Test 6: parseAnswer 方法 - 自由文本
// ============================================================
{
  const tool = new AskUserTool();
  const options = [
    { label: 'Option A', value: 'a' },
  ];

  test('自由文本-不匹配任何选项', tool.parseAnswer('something else', options) === 'something else');
  test('自由文本-无选项', tool.parseAnswer('hello', undefined) === 'hello');
}

// ============================================================
// Test 7: execute 返回 pending 状态（需要外部 resolve）
// ============================================================
{
  const tool = new AskUserTool();
  const result = tool.execute({
    question: 'Test question?',
    options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }],
  });
  // execute 应返回包含问题文本的结果（供工具循环使用）
  test('execute 返回问题内容', result.content.includes('Test question?'));
  test('execute 不是错误', result.isError === false);
}

// ============================================================
// Test 8: describeAction 方法
// ============================================================
{
  const tool = new AskUserTool();
  const desc = tool.describeAction!({ question: 'What is your name?' });
  test('describeAction 包含问题', desc.includes('What is your name?'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nAskUser tool tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
