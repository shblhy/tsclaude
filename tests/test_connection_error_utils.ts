/**
 * 测试：连接错误检测 + SSL 错误提示 + HTML 消息清理
 *
 * 对应 Claude Code 的 api/errorUtils.ts
 *
 * 运行方式：npx tsx tests/test_connection_error_utils.ts
 */
import {
  extractConnectionErrorDetails,
  getSSLErrorHint,
  sanitizeMessageHTML,
  formatConnectionError,
} from '../src/infra/connection_error_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// extractConnectionErrorDetails 基本 SSL 错误
// ============================================================
{
  const err = new Error('connection failed');
  (err as any).code = 'UNABLE_TO_VERIFY_LEAF_SIGNATURE';
  const r = extractConnectionErrorDetails(err);
  test('提取 SSL 错误码', r !== null && r.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE');
  test('标记为 SSL 错误', r !== null && r.isSSLError === true);
}

// ============================================================
// extractConnectionErrorDetails 非 SSL 连接错误
// ============================================================
{
  const err = new Error('timeout');
  (err as any).code = 'ETIMEDOUT';
  const r = extractConnectionErrorDetails(err);
  test('提取超时错误码', r !== null && r.code === 'ETIMEDOUT');
  test('超时不是 SSL 错误', r !== null && r.isSSLError === false);
}

// ============================================================
// extractConnectionErrorDetails 嵌套 cause 链
// ============================================================
{
  const innerErr = new Error('ssl failure');
  (innerErr as any).code = 'CERT_HAS_EXPIRED';
  const outerErr = new Error('request failed');
  (outerErr as any).cause = innerErr;
  const r = extractConnectionErrorDetails(outerErr);
  test('从 cause 链提取', r !== null && r.code === 'CERT_HAS_EXPIRED');
  test('cause 链 SSL', r !== null && r.isSSLError === true);
}

// ============================================================
// extractConnectionErrorDetails 深度嵌套
// ============================================================
{
  const level3 = new Error('root');
  (level3 as any).code = 'SELF_SIGNED_CERT_IN_CHAIN';
  const level2 = new Error('mid'); (level2 as any).cause = level3;
  const level1 = new Error('top'); (level1 as any).cause = level2;
  const r = extractConnectionErrorDetails(level1);
  test('深层 cause', r !== null && r.code === 'SELF_SIGNED_CERT_IN_CHAIN');
}

// ============================================================
// extractConnectionErrorDetails 无 code 属性
// ============================================================
{
  const err = new Error('generic error');
  test('无 code 返回 null', extractConnectionErrorDetails(err) === null);
}

// ============================================================
// extractConnectionErrorDetails null/undefined
// ============================================================
{
  test('null 返回 null', extractConnectionErrorDetails(null) === null);
  test('undefined 返回 null', extractConnectionErrorDetails(undefined) === null);
  test('非对象返回 null', extractConnectionErrorDetails('string') === null);
}

// ============================================================
// extractConnectionErrorDetails 循环 cause 保护
// ============================================================
{
  const err = new Error('circular');
  (err as any).cause = err; // 自引用
  const r = extractConnectionErrorDetails(err);
  // 不应死循环，应安全返回 null（没有 code）
  test('循环 cause 安全', r === null);
}

// ============================================================
// extractConnectionErrorDetails 最大深度
// ============================================================
{
  // 创建超过 5 层的 cause 链
  let current: any = new Error('deep-code');
  current.code = 'CERT_REVOKED';
  for (let i = 0; i < 10; i++) {
    const outer = new Error(`level-${i}`);
    outer.cause = current;
    current = outer;
  }
  // 深度限制为 5，应找不到
  const r = extractConnectionErrorDetails(current);
  test('超过深度限制返回 null', r === null);
}

// ============================================================
// getSSLErrorHint SSL 错误
// ============================================================
{
  const err = new Error('ssl');
  (err as any).code = 'DEPTH_ZERO_SELF_SIGNED_CERT';
  const hint = getSSLErrorHint(err);
  test('SSL 提示非空', hint !== null);
  test('提示含 NODE_EXTRA_CA_CERTS', hint !== null && hint.includes('NODE_EXTRA_CA_CERTS'));
}

// ============================================================
// getSSLErrorHint 非 SSL 错误
// ============================================================
{
  const err = new Error('timeout');
  (err as any).code = 'ETIMEDOUT';
  test('非 SSL 无提示', getSSLErrorHint(err) === null);
}

// ============================================================
// getSSLErrorHint 无错误
// ============================================================
{
  test('null 无提示', getSSLErrorHint(null) === null);
}

// ============================================================
// sanitizeMessageHTML 无 HTML
// ============================================================
{
  test('纯文本不变', sanitizeMessageHTML('hello world') === 'hello world');
}

// ============================================================
// sanitizeMessageHTML 含 HTML（有 title）
// ============================================================
{
  const html = '<!DOCTYPE html><html><head><title>502 Bad Gateway</title></head><body>...</body></html>';
  test('提取 title', sanitizeMessageHTML(html) === '502 Bad Gateway');
}

// ============================================================
// sanitizeMessageHTML 含 HTML（无 title）
// ============================================================
{
  const html = '<html><body>error</body></html>';
  test('无 title 返回空', sanitizeMessageHTML(html) === '');
}

// ============================================================
// sanitizeMessageHTML 空字符串
// ============================================================
{
  test('空字符串', sanitizeMessageHTML('') === '');
}

// ============================================================
// formatConnectionError SSL 错误
// ============================================================
{
  test('SSL 验证失败', formatConnectionError('UNABLE_TO_VERIFY_LEAF_SIGNATURE', true).includes('SSL certificate verification failed'));
  test('证书过期', formatConnectionError('CERT_HAS_EXPIRED', true).includes('expired'));
  test('自签名证书', formatConnectionError('DEPTH_ZERO_SELF_SIGNED_CERT', true).includes('Self-signed'));
  test('主机名不匹配', formatConnectionError('ERR_TLS_CERT_ALTNAME_INVALID', true).includes('hostname mismatch'));
  test('证书未生效', formatConnectionError('CERT_NOT_YET_VALID', true).includes('not yet valid'));
  test('证书吊销', formatConnectionError('CERT_REVOKED', true).includes('revoked'));
  test('默认 SSL', formatConnectionError('ERR_SSL_WRONG_VERSION_NUMBER', true).includes('SSL error'));
}

// ============================================================
// formatConnectionError 超时
// ============================================================
{
  test('超时错误', formatConnectionError('ETIMEDOUT', false).includes('timed out'));
}

// ============================================================
// formatConnectionError 一般连接错误
// ============================================================
{
  test('一般连接错误', formatConnectionError('ECONNREFUSED', false).includes('ECONNREFUSED'));
}

// ============================================================
// 所有 SSL 错误码覆盖
// ============================================================
{
  const sslCodes = [
    'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    'UNABLE_TO_GET_ISSUER_CERT',
    'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
    'CERT_SIGNATURE_FAILURE',
    'CERT_NOT_YET_VALID',
    'CERT_HAS_EXPIRED',
    'CERT_REVOKED',
    'CERT_REJECTED',
    'CERT_UNTRUSTED',
    'DEPTH_ZERO_SELF_SIGNED_CERT',
    'SELF_SIGNED_CERT_IN_CHAIN',
    'CERT_CHAIN_TOO_LONG',
    'PATH_LENGTH_EXCEEDED',
    'ERR_TLS_CERT_ALTNAME_INVALID',
    'HOSTNAME_MISMATCH',
    'ERR_TLS_HANDSHAKE_TIMEOUT',
    'ERR_SSL_WRONG_VERSION_NUMBER',
    'ERR_SSL_DECRYPTION_FAILED_OR_BAD_RECORD_MAC',
  ];

  for (const code of sslCodes) {
    const err = new Error('test');
    (err as any).code = code;
    const r = extractConnectionErrorDetails(err);
    test(`SSL 码 ${code}`, r !== null && r.isSSLError === true);
  }
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nConnection Error Utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
