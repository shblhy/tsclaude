/**
 * 测试：/json 命令 - JSON 美化和查询
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 美化 JSON 字符串 */
function prettyJson(input: string): string | null {
  try {
    const parsed = JSON.parse(input);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return null;
  }
}

/** 按路径查询 JSON 值 */
function queryJson(obj: unknown, queryPath: string): unknown {
  const parts = queryPath
    .replace(/\[(\d+)\]/g, '.$1') // array[0] → array.0
    .split('.')
    .filter(Boolean);

  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/** 解析查询路径 */
function parseJsonPath(pathStr: string): string[] {
  return pathStr
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean);
}

/** 获取 JSON 结构概览 */
function jsonOverview(obj: unknown, maxDepth: number = 2, depth: number = 0): string {
  const indent = '  '.repeat(depth);
  if (obj === null) return 'null';
  if (obj === undefined) return 'undefined';
  if (typeof obj === 'string') return `string(${obj.length})`;
  if (typeof obj === 'number') return `number`;
  if (typeof obj === 'boolean') return `boolean`;

  if (Array.isArray(obj)) {
    if (depth >= maxDepth) return `Array(${obj.length})`;
    if (obj.length === 0) return '[]';
    const items = obj.slice(0, 3).map(item => jsonOverview(item, maxDepth, depth + 1));
    const suffix = obj.length > 3 ? `, ... (${obj.length} items)` : '';
    return `[${items.join(', ')}${suffix}]`;
  }

  if (typeof obj === 'object') {
    const keys = Object.keys(obj as object);
    if (depth >= maxDepth) return `Object(${keys.length} keys)`;
    if (keys.length === 0) return '{}';
    const entries = keys.slice(0, 5).map(k => `${k}: ${jsonOverview((obj as Record<string, unknown>)[k], maxDepth, depth + 1)}`);
    const suffix = keys.length > 5 ? `, ... (${keys.length} keys)` : '';
    return `{ ${entries.join(', ')}${suffix} }`;
  }

  return String(obj);
}

// --- 测试 1：美化 JSON ---
{
  const result = prettyJson('{"a":1,"b":[2,3]}');
  test('美化成功', result !== null);
  test('有缩进', result!.includes('  '));
  test('有换行', result!.includes('\n'));
}

// --- 测试 2：无效 JSON ---
{
  const result = prettyJson('not json');
  test('无效返回null', result === null);
}

// --- 测试 3：空对象 ---
{
  const result = prettyJson('{}');
  test('空对象', result === '{}');
}

// --- 测试 4：查询基本路径 ---
{
  const obj = { name: 'test', age: 25 };
  test('查询 name', queryJson(obj, 'name') === 'test');
  test('查询 age', queryJson(obj, 'age') === 25);
}

// --- 测试 5：查询嵌套路径 ---
{
  const obj = { data: { user: { name: 'Alice' } } };
  test('嵌套查询', queryJson(obj, 'data.user.name') === 'Alice');
}

// --- 测试 6：查询数组 ---
{
  const obj = { items: ['a', 'b', 'c'] };
  test('数组索引', queryJson(obj, 'items[0]') === 'a');
  test('数组索引2', queryJson(obj, 'items[2]') === 'c');
}

// --- 测试 7：查询不存在路径 ---
{
  const obj = { a: 1 };
  test('不存在返回undefined', queryJson(obj, 'b') === undefined);
  test('深层不存在', queryJson(obj, 'b.c.d') === undefined);
}

// --- 测试 8：查询根 ---
{
  const obj = { a: 1 };
  const result = queryJson(obj, '');
  test('空路径返回根', JSON.stringify(result) === '{"a":1}');
}

// --- 测试 9：解析路径 ---
{
  const parts = parseJsonPath('data.items[0].name');
  test('路径长度', parts.length === 4);
  test('路径0', parts[0] === 'data');
  test('路径1', parts[1] === 'items');
  test('路径2', parts[2] === '0');
  test('路径3', parts[3] === 'name');
}

// --- 测试 10：概览基本类型 ---
{
  test('null概览', jsonOverview(null) === 'null');
  test('string概览', jsonOverview('hello').includes('string'));
  test('number概览', jsonOverview(42) === 'number');
  test('boolean概览', jsonOverview(true) === 'boolean');
}

// --- 测试 11：概览对象 ---
{
  const overview = jsonOverview({ name: 'test', count: 5 });
  test('对象概览有key', overview.includes('name'));
  test('对象概览有类型', overview.includes('string'));
}

// --- 测试 12：概览数组 ---
{
  const overview = jsonOverview([1, 2, 3, 4, 5]);
  test('数组概览', overview.includes('number'));

  const bigArray = jsonOverview(Array.from({ length: 100 }, (_, i) => i));
  test('大数组截断', bigArray.includes('100 items'));
}

// --- 测试 13：查询混合路径 ---
{
  const obj = { users: [{ name: 'A' }, { name: 'B' }] };
  test('混合路径', queryJson(obj, 'users[1].name') === 'B');
}

// --- 测试 14：美化保留顺序 ---
{
  const input = '{"z":1,"a":2,"m":3}';
  const result = prettyJson(input)!;
  const zIdx = result.indexOf('"z"');
  const aIdx = result.indexOf('"a"');
  test('保留键顺序', zIdx < aIdx);
}

console.log(`\n=== /json 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
