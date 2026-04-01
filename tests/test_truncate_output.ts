// 工具输出截断测试
// 运行方式：npx tsx tests/test_truncate_output.ts

import { truncateToolOutput } from '../src/services/query_engine.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 短输出不截断
{
  const input = 'hello world';
  const result = truncateToolOutput(input);
  assert('短输出-不变', result === input);
}

// Test 2: 刚好 8000 字符不截断
{
  const input = 'a'.repeat(8000);
  const result = truncateToolOutput(input);
  assert('8000字符-不截断', result === input);
  assert('8000字符-长度不变', result.length === 8000);
}

// Test 3: 超过 8000 字符截断
{
  const input = 'b'.repeat(10000);
  const result = truncateToolOutput(input);
  assert('10000字符-被截断', result.length < input.length);
  assert('10000字符-以b开头', result.startsWith('b'));
  assert('10000字符-包含提示', result.includes('[输出已截断'));
  assert('10000字符-包含总长度', result.includes('10000 字符'));
  assert('10000字符-包含8000', result.includes('8000'));
}

// Test 4: 超大输出
{
  const input = 'x'.repeat(100000);
  const result = truncateToolOutput(input);
  assert('超大输出-被截断', result.length < 9000); // 8000 + 提示文本
  assert('超大输出-包含100000', result.includes('100000'));
}

// Test 5: 空字符串
{
  const result = truncateToolOutput('');
  assert('空字符串-不变', result === '');
}

// Test 6: 截断后内容正确
{
  const input = 'A'.repeat(4000) + 'B'.repeat(4001);
  const result = truncateToolOutput(input);
  assert('截断内容-前8000字符正确', result.startsWith('A'.repeat(4000)));
  assert('截断内容-不含完整B', !result.includes('B'.repeat(4001)));
}

// Test 7: 包含多行的输出
{
  const lines = Array.from({ length: 5000 }, (_, i) => `line ${i}`).join('\n');
  const result = truncateToolOutput(lines);
  if (lines.length > 8000) {
    assert('多行输出-被截断', result.includes('[输出已截断'));
  } else {
    assert('多行输出-不截断', result === lines);
  }
}

// Test 8: 截断提示格式
{
  const input = 'z'.repeat(12345);
  const result = truncateToolOutput(input);
  assert('提示格式-包含字符数', result.includes('12345 字符'));
  assert('提示格式-包含显示前', result.includes('显示前 8000'));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
