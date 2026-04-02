/**
 * 测试：ErrorRecovery - 错误恢复策略引擎
 *
 * Cycle 50：错误分类、恢复策略推荐、自动修复建议
 */

import { ErrorRecovery, type ErrorCategory, type RecoverySuggestion } from '../src/services/error_recovery.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 错误分类 ──

console.log('错误分类');

{
  const cat = ErrorRecovery.classify(new Error('ENOENT: no such file'));
  assertEq(cat, 'file_not_found', 'ENOENT → file_not_found');
}

{
  const cat = ErrorRecovery.classify(new Error('EACCES: permission denied'));
  assertEq(cat, 'permission_denied', 'EACCES → permission_denied');
}

{
  const cat = ErrorRecovery.classify({ status: 429, message: 'rate limited' });
  assertEq(cat, 'rate_limit', '429 → rate_limit');
}

{
  const cat = ErrorRecovery.classify({ status: 529, message: 'overloaded' });
  assertEq(cat, 'api_overload', '529 → api_overload');
}

{
  const cat = ErrorRecovery.classify({ status: 500, message: 'internal error' });
  assertEq(cat, 'api_error', '500 → api_error');
}

{
  const cat = ErrorRecovery.classify(new Error('ECONNREFUSED'));
  assertEq(cat, 'network', 'ECONNREFUSED → network');
}

{
  const cat = ErrorRecovery.classify(new Error('ETIMEDOUT'));
  assertEq(cat, 'network', 'ETIMEDOUT → network');
}

{
  const cat = ErrorRecovery.classify(new Error('context length exceeded'));
  assertEq(cat, 'context_overflow', 'context length → context_overflow');
}

{
  const cat = ErrorRecovery.classify(new Error('something unknown happened'));
  assertEq(cat, 'unknown', '未知错误 → unknown');
}

{
  const cat = ErrorRecovery.classify(new Error('SyntaxError: Unexpected token'));
  assertEq(cat, 'syntax_error', 'SyntaxError → syntax_error');
}

{
  const cat = ErrorRecovery.classify({ status: 401, message: 'unauthorized' });
  assertEq(cat, 'auth_error', '401 → auth_error');
}

// ── 恢复建议 ──

console.log('恢复建议');

{
  const suggestions = ErrorRecovery.suggest('file_not_found');
  assert(suggestions.length > 0, 'file_not_found 有建议');
  assert(suggestions.some(s => s.action.length > 0), '建议有内容');
}

{
  const suggestions = ErrorRecovery.suggest('rate_limit');
  assert(suggestions.length > 0, 'rate_limit 有建议');
  assert(suggestions.some(s => s.autoRetry === true), 'rate_limit 可自动重试');
}

{
  const suggestions = ErrorRecovery.suggest('context_overflow');
  assert(suggestions.length > 0, 'context_overflow 有建议');
  assert(suggestions.some(s => s.action.includes('compact') || s.action.includes('压缩')), '建议压缩');
}

{
  const suggestions = ErrorRecovery.suggest('auth_error');
  assert(suggestions.length > 0, 'auth_error 有建议');
}

{
  const suggestions = ErrorRecovery.suggest('network');
  assert(suggestions.length > 0, 'network 有建议');
  assert(suggestions.some(s => s.autoRetry === true), '网络错误可重试');
}

{
  const suggestions = ErrorRecovery.suggest('unknown');
  assert(suggestions.length > 0, '未知错误也有建议');
}

// ── 完整流程：classify + suggest ──

console.log('完整流程');

{
  const error = new Error('ENOENT: no such file or directory');
  const cat = ErrorRecovery.classify(error);
  const suggestions = ErrorRecovery.suggest(cat);
  assert(suggestions.length > 0, '完整流程有建议');
}

{
  const error = { status: 429, message: 'rate limited' };
  const result = ErrorRecovery.analyze(error);
  assertEq(result.category, 'rate_limit', 'analyze 分类正确');
  assert(result.suggestions.length > 0, 'analyze 有建议');
  assert(typeof result.userMessage === 'string', 'analyze 有用户消息');
  assert(result.userMessage.length > 0, '用户消息非空');
}

// ── formatRecovery ──

console.log('formatRecovery');

{
  const result = ErrorRecovery.analyze(new Error('ECONNREFUSED'));
  const formatted = ErrorRecovery.formatRecovery(result);
  assert(typeof formatted === 'string', '返回字符串');
  assert(formatted.length > 0, '非空');
  assert(formatted.includes('网络') || formatted.includes('连接') || formatted.includes('network'), '包含类别信息');
}

// ── isRetryable ──

console.log('isRetryable');

{
  assertEq(ErrorRecovery.isRetryable('rate_limit'), true, 'rate_limit 可重试');
  assertEq(ErrorRecovery.isRetryable('network'), true, 'network 可重试');
  assertEq(ErrorRecovery.isRetryable('api_overload'), true, 'api_overload 可重试');
  assertEq(ErrorRecovery.isRetryable('api_error'), true, 'api_error 可重试');
  assertEq(ErrorRecovery.isRetryable('auth_error'), false, 'auth_error 不可重试');
  assertEq(ErrorRecovery.isRetryable('file_not_found'), false, 'file_not_found 不可重试');
  assertEq(ErrorRecovery.isRetryable('permission_denied'), false, 'permission_denied 不可重试');
  assertEq(ErrorRecovery.isRetryable('context_overflow'), false, 'context_overflow 不可重试');
  assertEq(ErrorRecovery.isRetryable('syntax_error'), false, 'syntax_error 不可重试');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
