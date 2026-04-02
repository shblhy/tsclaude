/**
 * 测试：PromptTemplate - 提示词模板引擎
 *
 * Cycle 36：变量替换、条件块、默认值
 */

import { PromptTemplate, renderTemplate } from '../src/services/prompt_template.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本变量替换 ──

console.log('基本变量替换');

{
  const result = renderTemplate('Hello, {{name}}!', { name: 'World' });
  assertEq(result, 'Hello, World!', '简单替换');
}

{
  const result = renderTemplate('{{a}} + {{b}} = {{c}}', { a: '1', b: '2', c: '3' });
  assertEq(result, '1 + 2 = 3', '多变量替换');
}

{
  const result = renderTemplate('无变量', {});
  assertEq(result, '无变量', '无变量原样返回');
}

// ── 未定义变量 ──

console.log('未定义变量');

{
  const result = renderTemplate('Hello, {{name}}!', {});
  assertEq(result, 'Hello, !', '未定义变量替换为空');
}

// ── 默认值 ──

console.log('默认值');

{
  const result = renderTemplate('Model: {{model|sonnet}}', {});
  assertEq(result, 'Model: sonnet', '使用默认值');
}

{
  const result = renderTemplate('Model: {{model|sonnet}}', { model: 'opus' });
  assertEq(result, 'Model: opus', '有值时不用默认');
}

{
  const result = renderTemplate('{{a|默认A}} {{b|默认B}}', { a: '值A' });
  assertEq(result, '值A 默认B', '部分有值部分默认');
}

// ── 条件块 ──

console.log('条件块');

{
  const result = renderTemplate('{{#if debug}}调试模式开启{{/if}}', { debug: 'true' });
  assertEq(result, '调试模式开启', '条件为 true 显示内容');
}

{
  const result = renderTemplate('{{#if debug}}调试模式开启{{/if}}', {});
  assertEq(result, '', '条件不存在隐藏内容');
}

{
  const result = renderTemplate('{{#if debug}}调试模式开启{{/if}}', { debug: '' });
  assertEq(result, '', '空字符串视为 false');
}

{
  const result = renderTemplate('前缀 {{#if flag}}中间{{/if}} 后缀', { flag: 'yes' });
  assertEq(result, '前缀 中间 后缀', '条件块嵌在文本中');
}

{
  const result = renderTemplate('前缀 {{#if flag}}中间{{/if}} 后缀', {});
  assertEq(result, '前缀  后缀', '条件块隐藏时保留前后文本');
}

// ── 多个条件块 ──

console.log('多个条件块');

{
  const tpl = '{{#if a}}A{{/if}} {{#if b}}B{{/if}} {{#if c}}C{{/if}}';
  const result = renderTemplate(tpl, { a: '1', c: '1' });
  assertEq(result, 'A  C', '多条件块独立判断');
}

// ── 条件块中有变量 ──

console.log('条件块中有变量');

{
  const result = renderTemplate('{{#if user}}欢迎 {{user}}{{/if}}', { user: 'Alice' });
  assertEq(result, '欢迎 Alice', '条件块内的变量被替换');
}

// ── PromptTemplate 类 ──

console.log('PromptTemplate 类');

{
  const tpl = new PromptTemplate('你是 {{role}}，在 {{cwd}} 目录下工作。');
  const result = tpl.render({ role: 'AI 助手', cwd: '/workspace' });
  assertEq(result, '你是 AI 助手，在 /workspace 目录下工作。', '类实例渲染');
}

{
  const tpl = new PromptTemplate('{{greeting}}');
  assertEq(tpl.variables().length, 1, '提取 1 个变量');
  assertEq(tpl.variables()[0], 'greeting', '变量名为 greeting');
}

{
  const tpl = new PromptTemplate('{{a}} {{b|默认}} {{#if c}}有C{{/if}}');
  const vars = tpl.variables();
  assert(vars.includes('a'), '包含 a');
  assert(vars.includes('b'), '包含 b');
  // c 是条件变量也应被提取
  assert(vars.includes('c'), '包含条件变量 c');
}

// ── 空模板 ──

console.log('空模板');

{
  const result = renderTemplate('', { name: 'test' });
  assertEq(result, '', '空模板返回空');
}

// ── 特殊字符不干扰 ──

console.log('特殊字符');

{
  const result = renderTemplate('Price: $100 {{item}}', { item: 'widget' });
  assertEq(result, 'Price: $100 widget', '$ 不干扰');
}

{
  const result = renderTemplate('Path: {{path}}', { path: 'C:\\Users\\test' });
  assertEq(result, 'Path: C:\\Users\\test', '反斜杠不干扰');
}

// ── 重复变量 ──

console.log('重复变量');

{
  const result = renderTemplate('{{x}} and {{x}}', { x: 'hello' });
  assertEq(result, 'hello and hello', '重复变量都被替换');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
