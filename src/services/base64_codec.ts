/**
 * Base64 编码解码器
 *
 * 字符串与 Base64 互转。
 * 功能：
 * - encode / decode 标准 Base64
 * - encodeUrlSafe / decodeUrlSafe URL 安全编码（- _ 替代 + /）
 * - isValidBase64 验证 Base64 格式
 * - 支持 UTF-8 字符（中文、Emoji）
 */

/**
 * Base64 编码解码器
 */
export class Base64Codec {
  /**
   * 编码为 Base64
   */
  static encode(str: string): string {
    if (str === '') return '';
    // Node.js 环境使用 Buffer
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'utf-8').toString('base64');
    }
    // 浏览器环境使用 btoa（需先转 UTF-8）
    return btoa(unescape(encodeURIComponent(str)));
  }

  /**
   * 解码 Base64
   */
  static decode(base64: string): string {
    if (base64 === '') return '';
    // Node.js 环境使用 Buffer
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(base64, 'base64').toString('utf-8');
    }
    // 浏览器环境使用 atob
    return decodeURIComponent(escape(atob(base64)));
  }

  /**
   * URL 安全编码（+ → -, / → _, 去除 =）
   */
  static encodeUrlSafe(str: string): string {
    return this.encode(str)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /**
   * URL 安全解码
   */
  static decodeUrlSafe(base64: string): string {
    // 还原标准 Base64 格式
    let restored = base64.replace(/-/g, '+').replace(/_/g, '/');
    // 补齐 padding
    while (restored.length % 4 !== 0) {
      restored += '=';
    }
    return this.decode(restored);
  }

  /**
   * 验证是否为有效 Base64 字符串
   */
  static isValidBase64(str: string): boolean {
    // 标准 Base64 字符集 + padding
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(str)) return false;

    // 长度必须是 4 的倍数
    return str.length % 4 === 0;
  }
}
