/**
 * 测试：/freq 命令 - 文件词频分析
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 代码停用词 */
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as',
  'if', 'else', 'then', 'do', 'it', 'this', 'that', 'and', 'or', 'not',
  // 代码关键字
  'const', 'let', 'var', 'function', 'return', 'import', 'export',
  'class', 'new', 'true', 'false', 'null', 'undefined', 'void',
  'typeof', 'instanceof', 'async', 'await', 'try', 'catch', 'throw',
]);

/** 提取标识符并计算频率 */
function wordFrequency(content: string, topN: number = 20): Array<{ word: string; count: number }> {
  // 提取标识符（字母开头、含字母数字下划线、至少2字符）
  const words = content.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
  const freq = new Map<string, number>();
  for (const w of words) {
    const lower = w.toLowerCase();
    if (lower.length < 2) continue;
    if (STOP_WORDS.has(lower)) continue;
    freq.set(lower, (freq.get(lower) || 0) + 1);
  }
  return [...freq.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
}

// --- 测试 1：基本词频 ---
{
  const content = 'hello world hello test hello world';
  const result = wordFrequency(content);
  test('最高频是 hello', result[0].word === 'hello');
  test('hello 出现3次', result[0].count === 3);
  test('world 出现2次', result[1].word === 'world' && result[1].count === 2);
}

// --- 测试 2：过滤停用词 ---
{
  const content = 'const x = 1; const y = 2; const result = x + y;';
  const result = wordFrequency(content);
  test('过滤 const', !result.some(r => r.word === 'const'));
  test('包含 result', result.some(r => r.word === 'result'));
}

// --- 测试 3：最短2字符 ---
{
  const content = 'a b c dd ee ff gg';
  const result = wordFrequency(content);
  test('过滤单字符', !result.some(r => r.word.length < 2));
  test('保留2字符', result.some(r => r.word === 'dd'));
}

// --- 测试 4：TopN 截断 ---
{
  let content = '';
  for (let i = 0; i < 30; i++) content += `word${i} `;
  const result = wordFrequency(content, 5);
  test('TopN 截断', result.length === 5);
}

// --- 测试 5：空内容 ---
{
  const result = wordFrequency('');
  test('空内容', result.length === 0);
}

// --- 测试 6：驼峰识别 ---
{
  const content = 'getUserName getUserName handleClick handleClick handleClick';
  const result = wordFrequency(content);
  test('整词频率', result[0].word === 'handleclick' && result[0].count === 3);
}

// --- 测试 7：TypeScript 代码 ---
{
  const content = `
    import { QueryEngine } from './engine';
    const engine = new QueryEngine();
    engine.submit('hello');
    engine.submit('world');
    console.log(engine);
  `;
  const result = wordFrequency(content);
  test('engine 最高频', result[0].word === 'engine');
  test('过滤 import', !result.some(r => r.word === 'import'));
}

console.log(`\n=== /freq 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
