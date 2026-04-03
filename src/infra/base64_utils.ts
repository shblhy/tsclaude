/**
 * 第1层：基础设施层 - Base64 工具
 *
 * 核心职责：
 * - Base64 编码和解码
 * - URL 安全的 Base64 变体
 */

export function base64Encode(str: string): string {
  if (!str) return '';
  return Buffer.from(str, 'utf-8').toString('base64');
}

export function base64Decode(str: string): string {
  if (!str) return '';
  return Buffer.from(str, 'base64').toString('utf-8');
}

export function base64UrlEncode(str: string): string {
  return base64Encode(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export function base64UrlDecode(str: string): string {
  let base64 = str
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  while (base64.length % 4) {
    base64 += '=';
  }

  return base64Decode(base64);
}
