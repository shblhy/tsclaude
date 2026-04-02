/**
 * 测试：字符串工具集
 *
 * 对应 Claude Code 的 stringUtils.ts
 * 通用字符串操作工具：转义、大写、复数、截断、安全拼接等
 *
 * 运行方式：npx tsx tests/test_string_utils.ts
 */
import {
  escapeRegExp,
  capitalize,
  plural,
  firstLineOf,
  countCharInString,
  normalizeFullWidthDigits,
  normalizeFullWidthSpace,
  safeJoinLines,
  EndTruncatingAccumulator,
  truncateToLines,
} from '../src/infra/string_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: escapeRegExp
// ============================================================
{
  test('转义点号', escapeRegExp('a.b') === 'a\\.b');
  test('转义星号', escapeRegExp('a*b') === 'a\\*b');
  test('转义方括号', escapeRegExp('[abc]') === '\\[abc\\]');
  test('转义圆括号', escapeRegExp('(a|b)') === '\\(a\\|b\\)');
  test('转义花括号', escapeRegExp('{1,2}') === '\\{1,2\\}');
  test('转义 $^+?', escapeRegExp('$^+?') === '\\$\\^\\+\\?');
  test('转义反斜杠', escapeRegExp('a\\b') === 'a\\\\b');
  test('普通文本不变', escapeRegExp('hello') === 'hello');
  test('空字符串不变', escapeRegExp('') === '');
  // 验证转义后可安全用于 RegExp
  const pattern = escapeRegExp('a.b+c');
  test('转义后可用于 RegExp', new RegExp(pattern).test('a.b+c'));
  test('转义后不误匹配', !new RegExp(pattern).test('axbxc'));
}

// ============================================================
// Test 2: capitalize
// ============================================================
{
  test('首字母大写', capitalize('hello') === 'Hello');
  test('保留后续大写', capitalize('fooBar') === 'FooBar');
  test('已大写不变', capitalize('Hello') === 'Hello');
  test('单字符', capitalize('a') === 'A');
  test('空字符串', capitalize('') === '');
  test('非字母开头', capitalize('123abc') === '123abc');
}

// ============================================================
// Test 3: plural
// ============================================================
{
  test('单数', plural(1, 'file') === 'file');
  test('复数默认加 s', plural(3, 'file') === 'files');
  test('0 用复数', plural(0, 'file') === 'files');
  test('自定义复数形式', plural(2, 'entry', 'entries') === 'entries');
  test('自定义单数', plural(1, 'entry', 'entries') === 'entry');
}

// ============================================================
// Test 4: firstLineOf
// ============================================================
{
  test('多行取第一行', firstLineOf('hello\nworld') === 'hello');
  test('单行', firstLineOf('hello') === 'hello');
  test('空字符串', firstLineOf('') === '');
  test('第一行为空', firstLineOf('\nhello') === '');
  test('多个换行', firstLineOf('a\nb\nc') === 'a');
}

// ============================================================
// Test 5: countCharInString
// ============================================================
{
  test('计数换行', countCharInString('a\nb\nc', '\n') === 2);
  test('无匹配', countCharInString('abc', '\n') === 0);
  test('全匹配', countCharInString('aaa', 'a') === 3);
  test('空字符串', countCharInString('', 'a') === 0);
  test('指定起始位置', countCharInString('ababa', 'a', 1) === 2);
}

// ============================================================
// Test 6: normalizeFullWidthDigits
// ============================================================
{
  test('全角数字转换', normalizeFullWidthDigits('０１２３４５６７８９') === '0123456789');
  test('半角不变', normalizeFullWidthDigits('0123') === '0123');
  test('混合', normalizeFullWidthDigits('价格：１２３元') === '价格：123元');
  test('无数字', normalizeFullWidthDigits('hello') === 'hello');
}

// ============================================================
// Test 7: normalizeFullWidthSpace
// ============================================================
{
  test('全角空格转换', normalizeFullWidthSpace('hello\u3000world') === 'hello world');
  test('多个全角空格', normalizeFullWidthSpace('\u3000\u3000') === '  ');
  test('半角空格不变', normalizeFullWidthSpace('hello world') === 'hello world');
  test('无空格', normalizeFullWidthSpace('hello') === 'hello');
}

// ============================================================
// Test 8: safeJoinLines 基本
// ============================================================
{
  test('正常拼接', safeJoinLines(['a', 'b', 'c']) === 'a,b,c');
  test('自定义分隔符', safeJoinLines(['a', 'b'], '\n') === 'a\nb');
  test('空数组', safeJoinLines([]) === '');
  test('单元素', safeJoinLines(['a']) === 'a');
}

// ============================================================
// Test 9: safeJoinLines 截断
// ============================================================
{
  // 'hello,world,foo' = 15 chars, 恰好不截断；用 14 触发截断
  const result = safeJoinLines(['hello', 'world', 'foo'], ',', 14);
  test('截断后有标记', result.includes('...[truncated]'));
}

// ============================================================
// Test 10: safeJoinLines 恰好不超限
// ============================================================
{
  const result = safeJoinLines(['ab', 'cd'], ',', 5);
  test('恰好不超限', result === 'ab,cd');
}

// ============================================================
// Test 11: EndTruncatingAccumulator 基本
// ============================================================
{
  const acc = new EndTruncatingAccumulator(100);
  acc.append('hello');
  acc.append(' world');
  test('基本累积', acc.toString() === 'hello world');
  test('长度正确', acc.length === 11);
  test('未截断', !acc.truncated);
}

// ============================================================
// Test 12: EndTruncatingAccumulator 截断
// ============================================================
{
  const acc = new EndTruncatingAccumulator(10);
  acc.append('12345');
  acc.append('67890');
  acc.append('ABCDE'); // 超出
  test('截断后标记', acc.truncated);
  test('截断后内容长度', acc.length === 10);
  test('截断消息', acc.toString().includes('[output truncated'));
  test('总字节数', acc.totalBytes === 15);
}

// ============================================================
// Test 13: EndTruncatingAccumulator clear
// ============================================================
{
  const acc = new EndTruncatingAccumulator(10);
  acc.append('12345678901234');
  acc.clear();
  test('clear 后长度 0', acc.length === 0);
  test('clear 后未截断', !acc.truncated);
  test('clear 后总字节 0', acc.totalBytes === 0);
}

// ============================================================
// Test 14: EndTruncatingAccumulator 继续截断
// ============================================================
{
  const acc = new EndTruncatingAccumulator(5);
  acc.append('12345');
  acc.append('more'); // 已满，截断
  acc.append('even more'); // 继续追加，不增长
  test('多次截断后长度不变', acc.length === 5);
}

// ============================================================
// Test 15: truncateToLines
// ============================================================
{
  test('不超限不截断', truncateToLines('a\nb\nc', 5) === 'a\nb\nc');
  test('截断到 2 行', truncateToLines('a\nb\nc\nd', 2) === 'a\nb…');
  test('截断到 1 行', truncateToLines('a\nb\nc', 1) === 'a…');
  test('空字符串', truncateToLines('', 5) === '');
  test('单行不截断', truncateToLines('hello', 1) === 'hello');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nString utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
