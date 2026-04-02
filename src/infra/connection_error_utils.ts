/**
 * 第1层：基础设施层 - 连接错误检测工具
 *
 * 对应 Claude Code 的 api/errorUtils.ts
 *
 * 核心职责：
 * - 遍历 error cause 链提取连接错误码
 * - SSL/TLS 错误识别（OpenSSL 错误码集合）
 * - SSL 错误修复提示生成
 * - HTML 错误页面清理（CloudFlare 等）
 * - 连接错误格式化
 */

// SSL/TLS 错误码集合（来自 OpenSSL）
const SSL_ERROR_CODES = new Set([
  // 证书验证错误
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
  'CERT_SIGNATURE_FAILURE',
  'CERT_NOT_YET_VALID',
  'CERT_HAS_EXPIRED',
  'CERT_REVOKED',
  'CERT_REJECTED',
  'CERT_UNTRUSTED',
  // 自签名证书
  'DEPTH_ZERO_SELF_SIGNED_CERT',
  'SELF_SIGNED_CERT_IN_CHAIN',
  // 证书链错误
  'CERT_CHAIN_TOO_LONG',
  'PATH_LENGTH_EXCEEDED',
  // 主机名/备用名错误
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'HOSTNAME_MISMATCH',
  // TLS 握手错误
  'ERR_TLS_HANDSHAKE_TIMEOUT',
  'ERR_SSL_WRONG_VERSION_NUMBER',
  'ERR_SSL_DECRYPTION_FAILED_OR_BAD_RECORD_MAC',
]);

export type ConnectionErrorDetails = {
  code: string;
  message: string;
  isSSLError: boolean;
};

/**
 * 从 error cause 链中提取连接错误详情
 * SDK 将底层错误包装在 cause 属性中，此函数沿链查找根错误码
 */
export function extractConnectionErrorDetails(
  error: unknown,
): ConnectionErrorDetails | null {
  if (!error || typeof error !== 'object') {
    return null;
  }

  let current: unknown = error;
  const maxDepth = 5;
  let depth = 0;

  while (current && depth < maxDepth) {
    if (
      current instanceof Error &&
      'code' in current &&
      typeof (current as any).code === 'string'
    ) {
      const code = (current as any).code as string;
      const isSSLError = SSL_ERROR_CODES.has(code);
      return {
        code,
        message: current.message,
        isSSLError,
      };
    }

    // 沿 cause 链继续
    if (
      current instanceof Error &&
      'cause' in current &&
      (current as any).cause !== current
    ) {
      current = (current as any).cause;
      depth++;
    } else {
      break;
    }
  }

  return null;
}

/**
 * 为 SSL/TLS 错误返回可操作的修复提示
 * 适用于企业代理（Zscaler 等）TLS 拦截场景
 */
export function getSSLErrorHint(error: unknown): string | null {
  const details = extractConnectionErrorDetails(error);
  if (!details?.isSSLError) {
    return null;
  }
  return `SSL certificate error (${details.code}). If you are behind a corporate proxy or TLS-intercepting firewall, set NODE_EXTRA_CA_CERTS to your CA bundle path, or ask IT to allowlist *.anthropic.com.`;
}

/**
 * 清理 HTML 内容（如 CloudFlare 错误页面）
 * 提取 <title> 作为用户友好消息，无 HTML 则原样返回
 */
export function sanitizeMessageHTML(message: string): string {
  if (message.includes('<!DOCTYPE html') || message.includes('<html')) {
    const titleMatch = message.match(/<title>([^<]+)<\/title>/);
    if (titleMatch && titleMatch[1]) {
      return titleMatch[1].trim();
    }
    return '';
  }
  return message;
}

/**
 * 根据错误码格式化连接错误消息
 */
export function formatConnectionError(
  code: string,
  isSSLError: boolean,
): string {
  // 超时错误
  if (code === 'ETIMEDOUT') {
    return 'Request timed out. Check your internet connection and proxy settings';
  }

  // SSL/TLS 错误
  if (isSSLError) {
    switch (code) {
      case 'UNABLE_TO_VERIFY_LEAF_SIGNATURE':
      case 'UNABLE_TO_GET_ISSUER_CERT':
      case 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY':
        return 'Unable to connect to API: SSL certificate verification failed. Check your proxy or corporate SSL certificates';
      case 'CERT_HAS_EXPIRED':
        return 'Unable to connect to API: SSL certificate has expired';
      case 'CERT_REVOKED':
        return 'Unable to connect to API: SSL certificate has been revoked';
      case 'DEPTH_ZERO_SELF_SIGNED_CERT':
      case 'SELF_SIGNED_CERT_IN_CHAIN':
        return 'Unable to connect to API: Self-signed certificate detected. Check your proxy or corporate SSL certificates';
      case 'ERR_TLS_CERT_ALTNAME_INVALID':
      case 'HOSTNAME_MISMATCH':
        return 'Unable to connect to API: SSL certificate hostname mismatch';
      case 'CERT_NOT_YET_VALID':
        return 'Unable to connect to API: SSL certificate is not yet valid';
      default:
        return `Unable to connect to API: SSL error (${code})`;
    }
  }

  return `Unable to connect to API (${code})`;
}
