/**
 * 测试 API 错误分类器
 *
 * 对应 Claude Code 的 API 错误处理逻辑
 * 分类 API 错误并生成用户友好消息
 *
 * 运行方式：npx tsx tests/test_api_error_classifier.ts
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
    classifyApiError,
    getRetryAfterMs,
    formatApiError,
    ApiErrorCategory,
  } = await import('../src/services/api_error_classifier.js');

  // === classifyApiError 测试 ===

  // Test 1: 429 → rate_limit
  console.log('Test 1: 429 → rate_limit');
  assert(classifyApiError(429) === ApiErrorCategory.RATE_LIMIT, '429 应为 rate_limit');

  // Test 2: 401 → auth
  console.log('Test 2: 401 → auth');
  assert(classifyApiError(401) === ApiErrorCategory.AUTH, '401 应为 auth');

  // Test 3: 403 → auth
  console.log('Test 3: 403 → auth');
  assert(classifyApiError(403) === ApiErrorCategory.AUTH, '403 应为 auth');

  // Test 4: 529 → overloaded
  console.log('Test 4: 529 → overloaded');
  assert(classifyApiError(529) === ApiErrorCategory.OVERLOADED, '529 应为 overloaded');

  // Test 5: 400 → invalid_request
  console.log('Test 5: 400 → invalid_request');
  assert(classifyApiError(400) === ApiErrorCategory.INVALID_REQUEST, '400 应为 invalid_request');

  // Test 6: 500 → server_error
  console.log('Test 6: 500 → server_error');
  assert(classifyApiError(500) === ApiErrorCategory.SERVER_ERROR, '500 应为 server_error');

  // Test 7: 503 → server_error
  console.log('Test 7: 503 → server_error');
  assert(classifyApiError(503) === ApiErrorCategory.SERVER_ERROR, '503 应为 server_error');

  // Test 8: 网络错误（无状态码）
  console.log('Test 8: 网络错误');
  assert(classifyApiError(undefined) === ApiErrorCategory.NETWORK, '无状态码应为 network');
  assert(classifyApiError(0) === ApiErrorCategory.NETWORK, '0 应为 network');

  // Test 9: 未知错误
  console.log('Test 9: 未知状态码');
  assert(classifyApiError(418) === ApiErrorCategory.UNKNOWN, '418 应为 unknown');

  // === getRetryAfterMs 测试 ===

  // Test 10: 数字秒数
  console.log('Test 10: getRetryAfterMs 数字');
  assert(getRetryAfterMs('30') === 30000, '30 秒 → 30000ms');

  // Test 11: 小数秒数
  console.log('Test 11: getRetryAfterMs 小数');
  assert(getRetryAfterMs('1.5') === 1500, '1.5 秒 → 1500ms');

  // Test 12: 空值
  console.log('Test 12: getRetryAfterMs 空值');
  assert(getRetryAfterMs(undefined) === null, 'undefined → null');
  assert(getRetryAfterMs('') === null, '空字符串 → null');

  // Test 13: HTTP 日期格式
  console.log('Test 13: getRetryAfterMs 日期格式');
  const futureDate = new Date(Date.now() + 60000);
  const httpDate = futureDate.toUTCString();
  const retryMs = getRetryAfterMs(httpDate);
  assert(retryMs !== null && retryMs > 0, '未来日期应返回正数');
  assert(retryMs !== null && retryMs <= 61000, '应约为 60 秒');

  // Test 14: 无效值
  console.log('Test 14: getRetryAfterMs 无效值');
  assert(getRetryAfterMs('invalid') === null, '无效字符串 → null');

  // === formatApiError 测试 ===

  // Test 15: rate_limit 消息
  console.log('Test 15: formatApiError rate_limit');
  const msg15 = formatApiError(ApiErrorCategory.RATE_LIMIT);
  assert(msg15.includes('限流') || msg15.includes('rate limit') || msg15.includes('频率'),
    `rate_limit 消息: "${msg15}"`);

  // Test 16: auth 消息
  console.log('Test 16: formatApiError auth');
  const msg16 = formatApiError(ApiErrorCategory.AUTH);
  assert(msg16.includes('认证') || msg16.includes('auth') || msg16.includes('密钥') || msg16.includes('API'),
    `auth 消息: "${msg16}"`);

  // Test 17: overloaded 消息
  console.log('Test 17: formatApiError overloaded');
  const msg17 = formatApiError(ApiErrorCategory.OVERLOADED);
  assert(msg17.includes('过载') || msg17.includes('overload') || msg17.includes('繁忙'),
    `overloaded 消息: "${msg17}"`);

  // Test 18: rate_limit 带 retryAfter
  console.log('Test 18: formatApiError 带 retryAfter');
  const msg18 = formatApiError(ApiErrorCategory.RATE_LIMIT, { retryAfterMs: 30000 });
  assert(msg18.includes('30'), `应包含等待时间: "${msg18}"`);

  // Test 19: rate_limit 带详情
  console.log('Test 19: formatApiError 带详情');
  const msg19 = formatApiError(ApiErrorCategory.RATE_LIMIT, { detail: 'daily limit exceeded' });
  assert(msg19.includes('daily limit'), `应包含详情: "${msg19}"`);

  // Test 20: network 消息
  console.log('Test 20: formatApiError network');
  const msg20 = formatApiError(ApiErrorCategory.NETWORK);
  assert(msg20.includes('网络') || msg20.includes('network') || msg20.includes('连接'),
    `network 消息: "${msg20}"`);

  // Test 21: 每个类别都有建议
  console.log('Test 21: 所有类别都有建议');
  for (const category of Object.values(ApiErrorCategory)) {
    const msg = formatApiError(category);
    assert(msg.length > 0, `${category} 应有消息`);
  }

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
