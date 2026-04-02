/**
 * 测试 Token 估算工具
 *
 * 对应 Claude Code 的 src/services/tokenEstimation.ts
 * 本地快速估算 token 数量（不调用 API）
 *
 * 运行方式：npx tsx tests/test_token_estimation.ts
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
  const {
    roughTokenCount,
    bytesPerTokenForFileType,
    roughTokenCountForFileType,
    estimateContentTokens,
  } = await import('../src/infra/token_estimation.js');

  // === roughTokenCount 测试 ===

  // Test 1: 空字符串
  console.log('Test 1: 空字符串 → 0 tokens');
  assert(roughTokenCount('') === 0, '空字符串应为 0');

  // Test 2: 默认比率（4 bytes/token）
  console.log('Test 2: 默认比率 4 bytes/token');
  // "hello world" = 11 chars → 11/4 = 2.75 → round → 3
  const r2 = roughTokenCount('hello world');
  assert(r2 === 3, `11 chars / 4 = 3, 实际 ${r2}`);

  // Test 3: 自定义比率
  console.log('Test 3: 自定义比率 2 bytes/token');
  const r3 = roughTokenCount('hello world', 2);
  assert(r3 === 6, `11 chars / 2 = 6, 实际 ${r3}`);

  // Test 4: 长文本估算
  console.log('Test 4: 长文本估算');
  const longText = 'a'.repeat(1000);
  assert(roughTokenCount(longText) === 250, '1000 chars / 4 = 250');

  // Test 5: 单字符
  console.log('Test 5: 单字符');
  assert(roughTokenCount('x') === 0, '1 char / 4 = 0.25 → round → 0');

  // Test 6: 精确整除
  console.log('Test 6: 精确整除');
  assert(roughTokenCount('abcd') === 1, '4 chars / 4 = 1');

  // === bytesPerTokenForFileType 测试 ===

  // Test 7: JSON 文件密度更高
  console.log('Test 7: JSON 文件密度更高');
  assert(bytesPerTokenForFileType('json') === 2, 'JSON 应为 2');
  assert(bytesPerTokenForFileType('jsonl') === 2, 'JSONL 应为 2');
  assert(bytesPerTokenForFileType('jsonc') === 2, 'JSONC 应为 2');

  // Test 8: 普通文件默认 4
  console.log('Test 8: 普通文件默认 4');
  assert(bytesPerTokenForFileType('ts') === 4, 'TypeScript 应为 4');
  assert(bytesPerTokenForFileType('py') === 4, 'Python 应为 4');
  assert(bytesPerTokenForFileType('md') === 4, 'Markdown 应为 4');
  assert(bytesPerTokenForFileType('') === 4, '空扩展名应为 4');

  // === roughTokenCountForFileType 测试 ===

  // Test 9: JSON 内容使用更高密度
  console.log('Test 9: JSON 内容估算');
  const jsonContent = '{"key": "value", "arr": [1, 2, 3]}';
  const jsonTokens = roughTokenCountForFileType(jsonContent, 'json');
  const defaultTokens = roughTokenCount(jsonContent);
  assert(jsonTokens > defaultTokens, 'JSON 估算应高于默认');
  assert(jsonTokens === Math.round(jsonContent.length / 2), 'JSON 应用 ratio 2');

  // Test 10: 普通文件和默认一致
  console.log('Test 10: 普通文件和默认一致');
  const tsContent = 'const x = 42;\nfunction foo() { return x; }';
  assert(
    roughTokenCountForFileType(tsContent, 'ts') === roughTokenCount(tsContent),
    'TypeScript 估算应等于默认'
  );

  // === estimateContentTokens 测试 ===

  // Test 11: 字符串内容
  console.log('Test 11: 字符串内容估算');
  const r11 = estimateContentTokens('hello world');
  assert(r11 === roughTokenCount('hello world'), '字符串应等于 roughTokenCount');

  // Test 12: 数组内容（多个文本块）
  console.log('Test 12: 数组内容估算');
  const blocks = [
    { type: 'text', text: 'hello' },
    { type: 'text', text: 'world' },
  ];
  const r12 = estimateContentTokens(blocks);
  assert(r12 === roughTokenCount('hello') + roughTokenCount('world'), '应为各块之和');

  // Test 13: 混合内容（含 tool_use）
  console.log('Test 13: 混合内容（含 tool_use）');
  const mixed = [
    { type: 'text', text: 'analyzing...' },
    { type: 'tool_use', name: 'Read', input: { file_path: '/tmp/test.ts' } },
  ];
  const r13 = estimateContentTokens(mixed);
  assert(r13 > 0, 'tool_use 内容应贡献 token 数');

  // Test 14: 空内容
  console.log('Test 14: 空内容');
  assert(estimateContentTokens('') === 0, '空字符串 → 0');
  assert(estimateContentTokens([]) === 0, '空数组 → 0');
  assert(estimateContentTokens(undefined) === 0, 'undefined → 0');

  // Test 15: 中文文本估算
  console.log('Test 15: 中文文本估算');
  const chinese = '你好世界';  // 4 chars × 3 bytes ≈ 12 bytes, / 4 = 3 tokens
  // 但我们按 string length 而非 byte length 算，所以 4 / 4 = 1
  const r15 = roughTokenCount(chinese);
  assert(r15 === 1, `4 中文字符 / 4 = 1, 实际 ${r15}`);

  // Test 16: thinking 块估算
  console.log('Test 16: thinking 块估算');
  const thinking = [
    { type: 'thinking', thinking: 'Let me think about this carefully...' },
  ];
  const r16 = estimateContentTokens(thinking);
  assert(r16 > 0, 'thinking 块应贡献 token 数');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
