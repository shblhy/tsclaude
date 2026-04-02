/**
 * 测试：JSONL 解析器与安全 JSON 解析
 *
 * 对应 Claude Code 的 json.ts（parseJSONL + safeParseJSON 部分）
 * JSONL 逐行解析 + 安全 JSON 解析
 *
 * 运行方式：npx tsx tests/test_json_utils.ts
 */
import {
  safeParseJSON,
  parseJSONL,
} from '../src/infra/json_parse.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// safeParseJSON
// ============================================================
{
  test('safeParseJSON 对象', JSON.stringify(safeParseJSON('{"a":1}')) === '{"a":1}');
  test('safeParseJSON 数组', JSON.stringify(safeParseJSON('[1,2,3]')) === '[1,2,3]');
  test('safeParseJSON 字符串', safeParseJSON('"hello"') === 'hello');
  test('safeParseJSON 数字', safeParseJSON('42') === 42);
  test('safeParseJSON null 值', safeParseJSON('null') === null);
  test('safeParseJSON true', safeParseJSON('true') === true);
  test('safeParseJSON false', safeParseJSON('false') === false);
}

{
  test('safeParseJSON 无效 JSON', safeParseJSON('{invalid}') === null);
  test('safeParseJSON 空字符串', safeParseJSON('') === null);
  test('safeParseJSON null 输入', safeParseJSON(null) === null);
  test('safeParseJSON undefined 输入', safeParseJSON(undefined) === null);
}

{
  // BOM 剥离
  test('safeParseJSON BOM', JSON.stringify(safeParseJSON('\uFEFF{"a":1}')) === '{"a":1}');
}

// ============================================================
// parseJSONL 字符串输入
// ============================================================
{
  const result = parseJSONL<{ id: number }>('{"id":1}\n{"id":2}\n{"id":3}');
  test('parseJSONL 基本', result.length === 3);
  test('parseJSONL 第一行', result[0]?.id === 1);
  test('parseJSONL 第三行', result[2]?.id === 3);
}

{
  const result = parseJSONL<number>('1\n2\n3\n');
  test('parseJSONL 数字', result.length === 3 && result[0] === 1 && result[2] === 3);
}

{
  const result = parseJSONL('');
  test('parseJSONL 空字符串', result.length === 0);
}

{
  const result = parseJSONL('\n\n\n');
  test('parseJSONL 空行', result.length === 0);
}

{
  // 畸形行跳过
  const result = parseJSONL<{ id: number }>('{"id":1}\n{bad}\n{"id":3}');
  test('parseJSONL 跳过畸形行', result.length === 2);
  test('parseJSONL 畸形行后继续', result[0]?.id === 1 && result[1]?.id === 3);
}

{
  // 尾部换行
  const result = parseJSONL<number>('1\n2\n');
  test('parseJSONL 尾部换行', result.length === 2);
}

{
  // BOM 剥离
  const result = parseJSONL<{ a: number }>('\uFEFF{"a":1}\n{"a":2}');
  test('parseJSONL BOM', result.length === 2 && result[0]?.a === 1);
}

{
  // 单行
  const result = parseJSONL<string>('"hello"');
  test('parseJSONL 单行', result.length === 1 && result[0] === 'hello');
}

{
  // 混合类型
  const result = parseJSONL('1\n"two"\n{"n":3}\n[4]');
  test('parseJSONL 混合类型', result.length === 4);
}

// ============================================================
// parseJSONL Buffer 输入
// ============================================================
{
  const buf = Buffer.from('{"id":1}\n{"id":2}\n{"id":3}', 'utf8');
  const result = parseJSONL<{ id: number }>(buf);
  test('parseJSONL Buffer 基本', result.length === 3);
  test('parseJSONL Buffer 值', result[0]?.id === 1 && result[2]?.id === 3);
}

{
  // Buffer BOM
  const buf = Buffer.from('\uFEFF{"a":1}\n{"a":2}', 'utf8');
  const result = parseJSONL<{ a: number }>(buf);
  test('parseJSONL Buffer BOM', result.length === 2 && result[0]?.a === 1);
}

{
  const buf = Buffer.from('', 'utf8');
  const result = parseJSONL(buf);
  test('parseJSONL Buffer 空', result.length === 0);
}

{
  // Buffer 畸形行
  const buf = Buffer.from('1\n{bad}\n3', 'utf8');
  const result = parseJSONL<number>(buf);
  test('parseJSONL Buffer 跳过畸形', result.length === 2);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nJSON utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
