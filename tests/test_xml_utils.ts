/**
 * 测试：XML/HTML 转义工具
 *
 * 对应 Claude Code 的 xml.ts
 * 安全转义 XML/HTML 特殊字符，防止注入
 *
 * 运行方式：npx tsx tests/test_xml_utils.ts
 */
import { escapeXml, escapeXmlAttr } from '../src/infra/xml_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: escapeXml 基本转义
// ============================================================
{
  test('& 转义', escapeXml('a & b') === 'a &amp; b');
  test('< 转义', escapeXml('a < b') === 'a &lt; b');
  test('> 转义', escapeXml('a > b') === 'a &gt; b');
}

// ============================================================
// Test 2: escapeXml 无需转义
// ============================================================
{
  test('普通文本不变', escapeXml('hello world') === 'hello world');
  test('空字符串不变', escapeXml('') === '');
  test('数字不变', escapeXml('12345') === '12345');
}

// ============================================================
// Test 3: escapeXml 多个特殊字符
// ============================================================
{
  test('混合转义', escapeXml('<div>a & b</div>') === '&lt;div&gt;a &amp; b&lt;/div&gt;');
}

// ============================================================
// Test 4: escapeXml 不转义引号
// ============================================================
{
  test('双引号不转义', escapeXml('"hello"') === '"hello"');
  test('单引号不转义', escapeXml("'hello'") === "'hello'");
}

// ============================================================
// Test 5: escapeXml 连续特殊字符
// ============================================================
{
  test('连续 &', escapeXml('&&') === '&amp;&amp;');
  test('连续 <>', escapeXml('<>') === '&lt;&gt;');
}

// ============================================================
// Test 6: escapeXmlAttr 基本转义
// ============================================================
{
  test('attr & 转义', escapeXmlAttr('a & b') === 'a &amp; b');
  test('attr < 转义', escapeXmlAttr('a < b') === 'a &lt; b');
  test('attr > 转义', escapeXmlAttr('a > b') === 'a &gt; b');
}

// ============================================================
// Test 7: escapeXmlAttr 引号转义
// ============================================================
{
  test('attr 双引号转义', escapeXmlAttr('"hello"') === '&quot;hello&quot;');
  test('attr 单引号转义', escapeXmlAttr("'hello'") === '&apos;hello&apos;');
}

// ============================================================
// Test 8: escapeXmlAttr 混合
// ============================================================
{
  test('attr 全部混合', escapeXmlAttr('<a href="x">\'&\'</a>') ===
    '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;');
}

// ============================================================
// Test 9: escapeXmlAttr 无需转义
// ============================================================
{
  test('attr 普通文本', escapeXmlAttr('hello') === 'hello');
  test('attr 空字符串', escapeXmlAttr('') === '');
}

// ============================================================
// Test 10: 实际场景 - 用户输入安全插入
// ============================================================
{
  const userInput = '<script>alert("xss")</script>';
  const escaped = escapeXml(userInput);
  test('XSS 防护', !escaped.includes('<script>'));
  test('XSS 转义正确', escaped === '&lt;script&gt;alert("xss")&lt;/script&gt;');
}

// ============================================================
// Test 11: 实际场景 - 属性值安全插入
// ============================================================
{
  const userInput = '" onclick="alert(1)"';
  const escaped = escapeXmlAttr(userInput);
  test('属性注入防护', !escaped.includes('"'));
}

// ============================================================
// Test 12: Unicode 字符不受影响
// ============================================================
{
  test('中文不变', escapeXml('你好世界') === '你好世界');
  test('emoji 不变', escapeXml('Hello 🌍') === 'Hello 🌍');
  test('attr 中文不变', escapeXmlAttr('你好') === '你好');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nXML utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
