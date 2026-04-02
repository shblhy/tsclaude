/**
 * 测试：编辑工具辅助函数
 *
 * 对应 Claude Code 的 FileEditTool/utils.ts + fileRead.ts
 *
 * 运行方式：npx tsx tests/test_edit_utils.ts
 */
import {
  normalizeQuotes,
  stripTrailingWhitespace,
  findActualString,
  applyEditToFile,
  detectLineEndingsForString,
} from '../src/infra/edit_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// normalizeQuotes 基本
// ============================================================
{
  test('直引号不变', normalizeQuotes('"hello"') === '"hello"');
  test('单直引号不变', normalizeQuotes("'hello'") === "'hello'");
}

// ============================================================
// normalizeQuotes 弯引号转换
// ============================================================
{
  test('左双弯引号', normalizeQuotes('\u201Chello\u201D') === '"hello"');
  test('左单弯引号', normalizeQuotes('\u2018hello\u2019') === "'hello'");
  test('混合弯引号', normalizeQuotes('\u201Cit\u2019s\u201D') === '"it\'s"');
}

// ============================================================
// normalizeQuotes 无引号
// ============================================================
{
  test('无引号不变', normalizeQuotes('hello world') === 'hello world');
  test('空字符串', normalizeQuotes('') === '');
}

// ============================================================
// stripTrailingWhitespace 基本
// ============================================================
{
  test('去除行尾空格', stripTrailingWhitespace('hello   \nworld  ') === 'hello\nworld');
  test('保留前导空格', stripTrailingWhitespace('  hello\n  world') === '  hello\n  world');
  test('空字符串', stripTrailingWhitespace('') === '');
}

// ============================================================
// stripTrailingWhitespace 不同行尾
// ============================================================
{
  test('CRLF 行尾', stripTrailingWhitespace('hello  \r\nworld  \r\n') === 'hello\r\nworld\r\n');
  test('CR 行尾', stripTrailingWhitespace('hello  \rworld  \r') === 'hello\rworld\r');
}

// ============================================================
// stripTrailingWhitespace tab
// ============================================================
{
  test('去除行尾 tab', stripTrailingWhitespace('hello\t\nworld\t') === 'hello\nworld');
}

// ============================================================
// findActualString 精确匹配
// ============================================================
{
  test('精确匹配', findActualString('hello world', 'hello') === 'hello');
  test('未找到', findActualString('hello world', 'xyz') === null);
}

// ============================================================
// findActualString 引号容错
// ============================================================
{
  const fileWithCurly = 'She said \u201Chello\u201D';
  const searchStraight = 'She said "hello"';
  const result = findActualString(fileWithCurly, searchStraight);
  test('弯引号容错匹配', result !== null);
  // 返回的是原始文件中的实际字符串（长度与搜索字符串相同）
  test('返回原始子串', result !== null && result.length === searchStraight.length);
}

// ============================================================
// findActualString 空字符串
// ============================================================
{
  test('搜索空字符串', findActualString('hello', '') === '');
  test('文件为空', findActualString('', 'hello') === null);
}

// ============================================================
// applyEditToFile 基本替换
// ============================================================
{
  test('基本替换', applyEditToFile('hello world', 'world', 'earth') === 'hello earth');
  test('替换首次出现', applyEditToFile('aaa', 'a', 'b') === 'baa');
}

// ============================================================
// applyEditToFile replaceAll
// ============================================================
{
  test('全部替换', applyEditToFile('aaa', 'a', 'b', true) === 'bbb');
}

// ============================================================
// applyEditToFile 删除（new_string 为空）
// ============================================================
{
  // 删除时，如果 old_string 后面紧跟换行，一起删除
  test('删除含换行', applyEditToFile('line1\nline2\nline3', 'line2', '') === 'line1\nline3');
}

// ============================================================
// applyEditToFile 删除 old_string 末尾本身有换行
// ============================================================
{
  // old_string 已含尾部换行时不再额外删除
  test('old 含换行', applyEditToFile('line1\nline2\nline3', 'line2\n', '') === 'line1\nline3');
}

// ============================================================
// applyEditToFile 空操作
// ============================================================
{
  test('未匹配不变', applyEditToFile('hello', 'xyz', 'abc') === 'hello');
}

// ============================================================
// applyEditToFile 新内容含特殊字符
// ============================================================
{
  // 确保 $& 等不被当作替换模式
  test('$& 安全', applyEditToFile('hello', 'hello', '$& world') === '$& world');
}

// ============================================================
// detectLineEndingsForString LF
// ============================================================
{
  test('LF 检测', detectLineEndingsForString('line1\nline2\nline3') === 'LF');
}

// ============================================================
// detectLineEndingsForString CRLF
// ============================================================
{
  test('CRLF 检测', detectLineEndingsForString('line1\r\nline2\r\nline3') === 'CRLF');
}

// ============================================================
// detectLineEndingsForString 混合（多数 CRLF）
// ============================================================
{
  test('混合偏 CRLF', detectLineEndingsForString('a\r\nb\r\nc\nd') === 'CRLF');
}

// ============================================================
// detectLineEndingsForString 混合（多数 LF）
// ============================================================
{
  test('混合偏 LF', detectLineEndingsForString('a\nb\nc\r\nd') === 'LF');
}

// ============================================================
// detectLineEndingsForString 无换行
// ============================================================
{
  test('无换行默认 LF', detectLineEndingsForString('no newlines') === 'LF');
}

// ============================================================
// detectLineEndingsForString 空字符串
// ============================================================
{
  test('空字符串默认 LF', detectLineEndingsForString('') === 'LF');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nEdit Utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
