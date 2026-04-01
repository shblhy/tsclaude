/**
 * 测试：API 错误消息改进
 */
import * as assert from 'node:assert';

/** 根据错误类型生成友好的错误消息 */
function formatApiError(error: any): string {
  const msg = error.message || String(error);
  const statusCode = error.status || error.statusCode;

  // 401: API key 无效
  if (statusCode === 401 || msg.includes('401') || msg.includes('authentication')) {
    return 'API key 无效或未设置。请检查 ANTHROPIC_API_KEY 环境变量。';
  }

  // 429: 限速
  if (statusCode === 429 || msg.includes('429') || msg.includes('rate limit')) {
    return '请求过于频繁，已触发限速。请稍后重试。';
  }

  // 529: API 过载
  if (statusCode === 529 || msg.includes('529') || msg.includes('overloaded')) {
    return 'API 服务过载。请稍后重试。';
  }

  // Context length exceeded
  if (msg.includes('context') && (msg.includes('length') || msg.includes('exceeded') || msg.includes('too long'))) {
    return '对话上下文过长。建议使用 /compact 压缩历史或 /clear 清空对话。';
  }

  // 网络错误
  if (msg.includes('ECONNREFUSED') || msg.includes('ENOTFOUND') || msg.includes('network') || msg.includes('timeout')) {
    return '网络连接失败。请检查网络连接或 API 端点配置。';
  }

  // 默认
  return `API 错误: ${msg}`;
}

// --- 测试 1：401 错误 ---
function test401() {
  const err = { status: 401, message: 'Invalid API key' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('API key'));
  assert.ok(msg.includes('ANTHROPIC_API_KEY'));
  console.log('  ✓ 401 错误提示正确');
}

// --- 测试 2：429 限速 ---
function test429() {
  const err = { status: 429, message: 'Rate limit exceeded' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('限速'));
  assert.ok(msg.includes('稍后重试'));
  console.log('  ✓ 429 限速提示正确');
}

// --- 测试 3：529 过载 ---
function test529() {
  const err = { status: 529, message: 'Service overloaded' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('过载'));
  console.log('  ✓ 529 过载提示正确');
}

// --- 测试 4：Context length ---
function testContextLength() {
  const err = { message: 'context length exceeded' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('上下文过长'));
  assert.ok(msg.includes('/compact'));
  console.log('  ✓ Context length 提示正确');
}

// --- 测试 5：网络错误 ---
function testNetworkError() {
  const err = { message: 'ECONNREFUSED' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('网络'));
  console.log('  ✓ 网络错误提示正确');
}

// --- 测试 6：未知错误 ---
function testUnknownError() {
  const err = { message: 'Something went wrong' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('API 错误'));
  assert.ok(msg.includes('Something went wrong'));
  console.log('  ✓ 未知错误显示原始消息');
}

// --- 测试 7：字符串中包含状态码 ---
function testStatusInMessage() {
  const err = { message: 'Request failed with status code 401' };
  const msg = formatApiError(err);
  assert.ok(msg.includes('API key'));
  console.log('  ✓ 消息中的状态码正确识别');
}

console.log('\n=== API 错误消息改进测试 ===');
test401();
test429();
test529();
testContextLength();
testNetworkError();
testUnknownError();
testStatusInMessage();
console.log('全部通过 ✓\n');
