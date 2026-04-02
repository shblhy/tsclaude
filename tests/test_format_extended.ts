/**
 * 测试格式化工具扩展 - formatNumber / formatTokens / formatRelativeTime
 *
 * 对应 Claude Code 的 src/utils/format.ts 中的数字/token/相对时间格式化
 *
 * 运行方式：npx tsx tests/test_format_extended.ts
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
    formatNumber,
    formatTokens,
    formatRelativeTime,
    formatSecondsShort,
  } = await import('../src/infra/format_utils.js');

  // === formatNumber 测试 ===

  // Test 1: 小数字不变
  console.log('Test 1: formatNumber 小数字');
  assert(formatNumber(42) === '42', `42 应为 "42", 实际 "${formatNumber(42)}"`);
  assert(formatNumber(999) === '999', `999 应为 "999", 实际 "${formatNumber(999)}"`);

  // Test 2: 千位缩写
  console.log('Test 2: formatNumber 千位缩写');
  const r2 = formatNumber(1500);
  assert(r2 === '1.5k', `1500 应为 "1.5k", 实际 "${r2}"`);

  // Test 3: 整千
  console.log('Test 3: formatNumber 整千');
  const r3 = formatNumber(1000);
  assert(r3 === '1.0k', `1000 应为 "1.0k", 实际 "${r3}"`);

  // Test 4: 百万
  console.log('Test 4: formatNumber 百万');
  const r4 = formatNumber(1500000);
  assert(r4 === '1.5m', `1500000 应为 "1.5m", 实际 "${r4}"`);

  // Test 5: 零
  console.log('Test 5: formatNumber 零');
  assert(formatNumber(0) === '0', `0 应为 "0", 实际 "${formatNumber(0)}"`);

  // === formatTokens 测试 ===

  // Test 6: 小数字
  console.log('Test 6: formatTokens 小数字');
  assert(formatTokens(500) === '500', `500 应为 "500", 实际 "${formatTokens(500)}"`);

  // Test 7: 整千去掉 .0
  console.log('Test 7: formatTokens 整千去 .0');
  const r7 = formatTokens(1000);
  assert(r7 === '1k', `1000 应为 "1k", 实际 "${r7}"`);

  // Test 8: 非整千
  console.log('Test 8: formatTokens 非整千');
  const r8 = formatTokens(1500);
  assert(r8 === '1.5k', `1500 应为 "1.5k", 实际 "${r8}"`);

  // Test 9: 大数
  console.log('Test 9: formatTokens 大数');
  const r9 = formatTokens(100000);
  assert(r9 === '100k', `100000 应为 "100k", 实际 "${r9}"`);

  // === formatSecondsShort 测试 ===

  // Test 10: 毫秒转秒
  console.log('Test 10: formatSecondsShort');
  assert(formatSecondsShort(1234) === '1.2s', `1234ms 应为 "1.2s"`);
  assert(formatSecondsShort(500) === '0.5s', `500ms 应为 "0.5s"`);
  assert(formatSecondsShort(0) === '0.0s', `0ms 应为 "0.0s"`);

  // === formatRelativeTime 测试 ===

  // Test 11: 几秒前
  console.log('Test 11: formatRelativeTime 几秒前');
  const now = new Date();
  const tenSecondsAgo = new Date(now.getTime() - 10000);
  const r11 = formatRelativeTime(tenSecondsAgo, { now });
  assert(r11.includes('10') && r11.includes('s'), `10 秒前: "${r11}"`);

  // Test 12: 几分钟前
  console.log('Test 12: formatRelativeTime 几分钟前');
  const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);
  const r12 = formatRelativeTime(fiveMinAgo, { now });
  assert(r12.includes('5') && r12.includes('m'), `5 分钟前: "${r12}"`);

  // Test 13: 几小时前
  console.log('Test 13: formatRelativeTime 几小时前');
  const twoHoursAgo = new Date(now.getTime() - 2 * 3600 * 1000);
  const r13 = formatRelativeTime(twoHoursAgo, { now });
  assert(r13.includes('2') && r13.includes('h'), `2 小时前: "${r13}"`);

  // Test 14: 几天前
  console.log('Test 14: formatRelativeTime 几天前');
  const threeDaysAgo = new Date(now.getTime() - 3 * 86400 * 1000);
  const r14 = formatRelativeTime(threeDaysAgo, { now });
  assert(r14.includes('3') && r14.includes('d'), `3 天前: "${r14}"`);

  // Test 15: 未来时间
  console.log('Test 15: formatRelativeTime 未来时间');
  const inFiveMin = new Date(now.getTime() + 5 * 60 * 1000);
  const r15 = formatRelativeTime(inFiveMin, { now });
  assert(r15.includes('in') && r15.includes('5'), `未来 5 分钟: "${r15}"`);

  // Test 16: 刚刚（0 秒）
  console.log('Test 16: formatRelativeTime 刚刚');
  const r16 = formatRelativeTime(now, { now });
  assert(r16.includes('0s'), `刚刚: "${r16}"`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
