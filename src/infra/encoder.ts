/**
 * 第1层：基础设施层 - Encoder
 *
 * 对应 Claude Code 的 encoder.ts
 *
 * 核心职责：
 * - Base64 编解码
 * - Hex 编解码
 * - URL 编解码
 * - HTML 实体编解码
 */

export class Encoder {
  static base64(str: string): string {
    return Buffer.from(str).toString('base64');
  }

  static base64Decode(str: string): string {
    return Buffer.from(str, 'base64').toString('utf-8');
  }

  static hex(str: string): string {
    return Buffer.from(str).toString('hex');
  }

  static hexDecode(str: string): string {
    return Buffer.from(str, 'hex').toString('utf-8');
  }

  static url(str: string): string {
    return encodeURIComponent(str);
  }

  static urlDecode(str: string): string {
    return decodeURIComponent(str);
  }

  static html(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  static htmlDecode(str: string): string {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'");
  }
}
