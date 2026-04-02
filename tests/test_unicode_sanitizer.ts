/**
 * 测试：Unicode 安全清理（Unicode Sanitization）
 *
 * 对应 Claude Code 的 sanitization.ts
 * 防御 Unicode 隐藏字符攻击（ASCII Smuggling / Hidden Prompt Injection）
 *
 * 运行方式：npx tsx tests/test_unicode_sanitizer.ts
 */
import {
  partiallySanitizeUnicode,
  recursivelySanitizeUnicode,
} from '../src/services/unicode_sanitizer.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 普通文本不受影响
// ============================================================
{
  test('ASCII 文本不变', partiallySanitizeUnicode('hello world') === 'hello world');
  test('中文文本不变', partiallySanitizeUnicode('你好世界') === '你好世界');
  test('空字符串不变', partiallySanitizeUnicode('') === '');
  test('数字和符号不变', partiallySanitizeUnicode('123 !@# $%^') === '123 !@# $%^');
}

// ============================================================
// Test 2: 零宽空格移除
// ============================================================
{
  const zwsp = '\u200B'; // Zero-width space
  const zwnj = '\u200C'; // Zero-width non-joiner
  const zwj = '\u200D';  // Zero-width joiner
  const lrm = '\u200E';  // Left-to-right mark
  const rlm = '\u200F';  // Right-to-left mark

  test('移除零宽空格', partiallySanitizeUnicode(`hello${zwsp}world`) === 'helloworld');
  test('移除零宽非连接符', partiallySanitizeUnicode(`a${zwnj}b`) === 'ab');
  test('移除零宽连接符', partiallySanitizeUnicode(`a${zwj}b`) === 'ab');
  test('移除 LTR 标记', partiallySanitizeUnicode(`text${lrm}here`) === 'texthere');
  test('移除 RTL 标记', partiallySanitizeUnicode(`text${rlm}here`) === 'texthere');
}

// ============================================================
// Test 3: 方向控制字符移除
// ============================================================
{
  const lre = '\u202A'; // Left-to-right embedding
  const rle = '\u202B'; // Right-to-left embedding
  const pdf = '\u202C'; // Pop directional formatting
  const lro = '\u202D'; // Left-to-right override
  const rlo = '\u202E'; // Right-to-left override

  test('移除 LRE', partiallySanitizeUnicode(`a${lre}b`) === 'ab');
  test('移除 RLE', partiallySanitizeUnicode(`a${rle}b`) === 'ab');
  test('移除 PDF', partiallySanitizeUnicode(`a${pdf}b`) === 'ab');
  test('移除 LRO', partiallySanitizeUnicode(`a${lro}b`) === 'ab');
  test('移除 RLO', partiallySanitizeUnicode(`a${rlo}b`) === 'ab');
}

// ============================================================
// Test 4: 方向隔离字符移除
// ============================================================
{
  const lri = '\u2066'; // Left-to-right isolate
  const rli = '\u2067'; // Right-to-left isolate
  const fsi = '\u2068'; // First strong isolate
  const pdi = '\u2069'; // Pop directional isolate

  test('移除 LRI', partiallySanitizeUnicode(`a${lri}b`) === 'ab');
  test('移除 RLI', partiallySanitizeUnicode(`a${rli}b`) === 'ab');
  test('移除 FSI', partiallySanitizeUnicode(`a${fsi}b`) === 'ab');
  test('移除 PDI', partiallySanitizeUnicode(`a${pdi}b`) === 'ab');
}

// ============================================================
// Test 5: BOM 移除
// ============================================================
{
  const bom = '\uFEFF';
  test('移除 BOM', partiallySanitizeUnicode(`${bom}hello`) === 'hello');
  test('移除中间 BOM', partiallySanitizeUnicode(`he${bom}llo`) === 'hello');
}

// ============================================================
// Test 6: 私有使用区移除
// ============================================================
{
  const pua = '\uE000'; // Private use area start
  const pua2 = '\uF8FF'; // Private use area end
  test('移除 PUA 起始', partiallySanitizeUnicode(`a${pua}b`) === 'ab');
  test('移除 PUA 结尾', partiallySanitizeUnicode(`a${pua2}b`) === 'ab');
}

// ============================================================
// Test 7: 保留合法 Unicode
// ============================================================
{
  test('保留日文', partiallySanitizeUnicode('こんにちは') === 'こんにちは');
  test('保留韩文', partiallySanitizeUnicode('안녕하세요') === '안녕하세요');
  test('保留 emoji', partiallySanitizeUnicode('hello 😀') === 'hello 😀');
  test('保留阿拉伯文', partiallySanitizeUnicode('مرحبا') === 'مرحبا');
  test('保留换行符', partiallySanitizeUnicode('line1\nline2') === 'line1\nline2');
  test('保留制表符', partiallySanitizeUnicode('col1\tcol2') === 'col1\tcol2');
}

// ============================================================
// Test 8: NFKC 规范化
// ============================================================
{
  // ﬁ (U+FB01 Latin small ligature fi) → NFKC → "fi"
  test('NFKC 规范化连字', partiallySanitizeUnicode('\uFB01le') === 'file');
  // ² (U+00B2) → NFKC → "2"
  test('NFKC 规范化上标', partiallySanitizeUnicode('x\u00B2') === 'x2');
}

// ============================================================
// Test 9: 多重危险字符
// ============================================================
{
  const nasty = `\u200Bhello\u202Eworld\uFEFF\uE000test`;
  const result = partiallySanitizeUnicode(nasty);
  test('多重危险字符全部移除', result === 'helloworldtest');
}

// ============================================================
// Test 10: recursivelySanitizeUnicode - 字符串
// ============================================================
{
  const result = recursivelySanitizeUnicode(`hello\u200Bworld`);
  test('递归清理字符串', result === 'helloworld');
}

// ============================================================
// Test 11: recursivelySanitizeUnicode - 数组
// ============================================================
{
  const result = recursivelySanitizeUnicode([`a\u200Bb`, `c\u200Dd`]);
  test('递归清理数组[0]', result[0] === 'ab');
  test('递归清理数组[1]', result[1] === 'cd');
}

// ============================================================
// Test 12: recursivelySanitizeUnicode - 对象
// ============================================================
{
  const result = recursivelySanitizeUnicode({
    name: `te\u200Bst`,
    value: `he\u200Dllo`,
  });
  test('递归清理对象值 name', result.name === 'test');
  test('递归清理对象值 value', result.value === 'hello');
}

// ============================================================
// Test 13: recursivelySanitizeUnicode - 嵌套结构
// ============================================================
{
  const result = recursivelySanitizeUnicode({
    items: [`a\u200Bb`, `c\u200Dd`],
    nested: { deep: `x\uFEFFy` },
  });
  test('嵌套数组[0]', result.items[0] === 'ab');
  test('嵌套数组[1]', result.items[1] === 'cd');
  test('嵌套对象', result.nested.deep === 'xy');
}

// ============================================================
// Test 14: recursivelySanitizeUnicode - 原始值
// ============================================================
{
  test('数字不变', recursivelySanitizeUnicode(42) === 42);
  test('布尔不变', recursivelySanitizeUnicode(true) === true);
  test('null 不变', recursivelySanitizeUnicode(null) === null);
  test('undefined 不变', recursivelySanitizeUnicode(undefined) === undefined);
}

// ============================================================
// Test 15: recursivelySanitizeUnicode - 对象键也清理
// ============================================================
{
  const input: Record<string, string> = {};
  input[`key\u200B`] = 'value';
  const result = recursivelySanitizeUnicode(input) as Record<string, string>;
  test('对象键被清理', 'key' in result);
  test('清理后键的值正确', result['key'] === 'value');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nUnicode sanitizer tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
