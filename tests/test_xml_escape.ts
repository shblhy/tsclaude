/**
 * 测试 XML 转义工具 - escapeXml / escapeXmlAttr
 *
 * 对应 Claude Code 的 src/utils/xml.ts
 * 安全转义 XML/HTML 特殊字符
 *
 * 运行方式：npx tsx tests/test_xml_escape.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { escapeXml, escapeXmlAttr } =
    await import('../src/infra/xml_utils.js');

  // === escapeXml 测试 ===

  // Test 1: 普通文本不变
  console.log('Test 1: 普通文本不变');
  assert(escapeXml('hello world') === 'hello world', '普通文本应保持不变');

  // Test 2: 转义 &
  console.log('Test 2: 转义 &');
  assert(escapeXml('a & b') === 'a &amp; b', '& 应转义为 &amp;');

  // Test 3: 转义 <
  console.log('Test 3: 转义 <');
  assert(escapeXml('<tag>') === '&lt;tag&gt;', '< > 应被转义');

  // Test 4: 转义 >
  console.log('Test 4: 转义 >');
  assert(escapeXml('a > b') === 'a &gt; b', '> 应转义为 &gt;');

  // Test 5: 多种字符组合
  console.log('Test 5: 多种字符组合');
  assert(
    escapeXml('<script>alert("xss")</script>') ===
      '&lt;script&gt;alert("xss")&lt;/script&gt;',
    '混合 HTML 标签应被转义',
  );

  // Test 6: 空字符串
  console.log('Test 6: 空字符串');
  assert(escapeXml('') === '', '空字符串不变');

  // Test 7: 不转义引号（escapeXml 仅处理 & < >）
  console.log('Test 7: escapeXml 不转义引号');
  assert(escapeXml('"hello"') === '"hello"', '双引号不应被转义');
  assert(escapeXml("'hello'") === "'hello'", '单引号不应被转义');

  // Test 8: 连续特殊字符
  console.log('Test 8: 连续特殊字符');
  assert(escapeXml('&&<<>>') === '&amp;&amp;&lt;&lt;&gt;&gt;', '连续字符应逐个转义');

  // Test 9: & 已转义的情况（双重转义）
  console.log('Test 9: 已有 &amp; 的再次转义');
  assert(escapeXml('&amp;') === '&amp;amp;', '已转义的 & 会再次转义');

  // === escapeXmlAttr 测试 ===

  // Test 10: 转义双引号
  console.log('Test 10: escapeXmlAttr 转义双引号');
  assert(escapeXmlAttr('say "hi"') === 'say &quot;hi&quot;', '双引号应转义');

  // Test 11: 转义单引号
  console.log('Test 11: escapeXmlAttr 转义单引号');
  assert(escapeXmlAttr("it's") === 'it&apos;s', '单引号应转义');

  // Test 12: 同时转义所有特殊字符
  console.log('Test 12: escapeXmlAttr 所有特殊字符');
  const input = `<a href="x" title='y'>&`;
  const expected = '&lt;a href=&quot;x&quot; title=&apos;y&apos;&gt;&amp;';
  assert(escapeXmlAttr(input) === expected, '所有 XML 属性特殊字符应被转义');

  // Test 13: 空字符串
  console.log('Test 13: escapeXmlAttr 空字符串');
  assert(escapeXmlAttr('') === '', '空字符串不变');

  // Test 14: 无特殊字符
  console.log('Test 14: escapeXmlAttr 无特殊字符');
  assert(escapeXmlAttr('normal text') === 'normal text', '无特殊字符不变');

  // Test 15: 真实场景 - 命令输出中的特殊字符
  console.log('Test 15: 真实场景 - 命令输出');
  const cmdOutput = 'ls -la | grep "test" && echo \'done\'';
  const escaped = escapeXmlAttr(cmdOutput);
  assert(!escaped.includes('<'), '不应包含未转义的 <');
  assert(!escaped.includes('"'), '不应包含未转义的双引号');
  assert(!escaped.includes("'"), '不应包含未转义的单引号');
  assert(escaped.includes('&amp;'), '& 应被转义');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
