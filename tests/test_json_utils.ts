/**
 * 测试：安全 JSON/JSONL 解析器
 *
 * 对应 Claude Code 的 json.ts + jsonRead.ts
 * 安全解析 JSON/JSONL，处理 BOM、畸形行
 *
 * 运行方式：npx tsx tests/test_json_utils.ts
 */
import {
  safeParseJSON,
  parseJSONL,
  stripBOM,
  safeStringify,
} from '../src/infra/json_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: stripBOM
// ============================================================
{
  test('无 BOM 不变', stripBOM('hello') === 'hello');
  test('有 BOM 移除', stripBOM('\uFEFFhello') === 'hello');
  test('空字符串不变', stripBOM('') === '');
  test('纯 BOM -> 空', stripBOM('\uFEFF') === '');
}

// ============================================================
// Test 2: safeParseJSON 正常解析
// ============================================================
{
  test('解析对象', JSON.stringify(safeParseJSON('{"a":1}')) === '{"a":1}');
  test('解析数组', JSON.stringify(safeParseJSON('[1,2,3]')) === '[1,2,3]');
  test('解析字符串', safeParseJSON('"hello"') === 'hello');
  test('解析数字', safeParseJSON('42') === 42);
  test('解析布尔', safeParseJSON('true') === true);
  test('解析 null', safeParseJSON('null') === null);
}

// ============================================================
// Test 3: safeParseJSON 错误处理
// ============================================================
{
  test('无效 JSON -> null', safeParseJSON('not json') === null);
  test('空字符串 -> null', safeParseJSON('') === null);
  test('undefined -> null', safeParseJSON(undefined) === null);
  test('null 输入 -> null', safeParseJSON(null) === null);
}

// ============================================================
// Test 4: safeParseJSON BOM 处理
// ============================================================
{
  test('BOM JSON 解析', JSON.stringify(safeParseJSON('\uFEFF{"a":1}')) === '{"a":1}');
}

// ============================================================
// Test 5: parseJSONL 基本解析
// ============================================================
{
  const result = parseJSONL<{ a: number }>(
    '{"a":1}\n{"a":2}\n{"a":3}\n',
  );
  test('JSONL 3 行', result.length === 3);
  test('JSONL 第1行', result[0]?.a === 1);
  test('JSONL 第2行', result[1]?.a === 2);
  test('JSONL 第3行', result[2]?.a === 3);
}

// ============================================================
// Test 6: parseJSONL 空行跳过
// ============================================================
{
  const result = parseJSONL<number>(
    '1\n\n2\n\n\n3\n',
  );
  test('跳过空行', result.length === 3);
  test('空行跳过后值正确', result[0] === 1 && result[1] === 2 && result[2] === 3);
}

// ============================================================
// Test 7: parseJSONL 畸形行跳过
// ============================================================
{
  const result = parseJSONL<number>(
    '1\nnot json\n3\n',
  );
  test('畸形行被跳过', result.length === 2);
  test('畸形行后值正确', result[0] === 1 && result[1] === 3);
}

// ============================================================
// Test 8: parseJSONL 无尾换行
// ============================================================
{
  const result = parseJSONL<number>('1\n2\n3');
  test('无尾换行也解析', result.length === 3);
}

// ============================================================
// Test 9: parseJSONL 空输入
// ============================================================
{
  test('空字符串 -> 空数组', parseJSONL('').length === 0);
  test('纯换行 -> 空数组', parseJSONL('\n\n\n').length === 0);
}

// ============================================================
// Test 10: parseJSONL BOM 处理
// ============================================================
{
  const result = parseJSONL<number>('\uFEFF1\n2\n');
  test('JSONL BOM 处理', result.length === 2);
  test('BOM 后第一行正确', result[0] === 1);
}

// ============================================================
// Test 11: parseJSONL 复杂对象
// ============================================================
{
  const data = [
    { name: 'Alice', scores: [10, 20] },
    { name: 'Bob', scores: [30] },
  ];
  const jsonl = data.map(d => JSON.stringify(d)).join('\n');
  const result = parseJSONL<{ name: string; scores: number[] }>(jsonl);
  test('复杂对象 2 行', result.length === 2);
  test('复杂对象 name', result[0]?.name === 'Alice');
  test('复杂对象 scores', result[0]?.scores?.[1] === 20);
}

// ============================================================
// Test 12: parseJSONL 单行
// ============================================================
{
  const result = parseJSONL<string>('"hello"');
  test('单行 JSONL', result.length === 1);
  test('单行值', result[0] === 'hello');
}

// ============================================================
// Test 13: safeStringify
// ============================================================
{
  test('对象序列化', safeStringify({ a: 1 }) === '{"a":1}');
  test('数组序列化', safeStringify([1, 2]) === '[1,2]');
  test('缩进序列化', safeStringify({ a: 1 }, 2) === '{\n  "a": 1\n}');
}

// ============================================================
// Test 14: safeStringify 循环引用
// ============================================================
{
  const obj: any = { a: 1 };
  obj.self = obj;
  const result = safeStringify(obj);
  test('循环引用不崩溃', result !== null);
  // 返回 null 或带 [Circular] 标记都可以
  test('循环引用有结果', typeof result === 'string' || result === null);
}

// ============================================================
// Test 15: parseJSONL 含空白行（仅空格/制表符）
// ============================================================
{
  const result = parseJSONL<number>('1\n   \n\t\n2');
  test('空白行跳过', result.length === 2);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nJSON utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
