/**
 * 第4层：工具层 - Buffer 工具
 *
 * 对应 Claude Code 的 src/tools/buffer_utils.ts
 *
 * 功能：
 * - 字符串和 Buffer 互转
 * - Buffer 拼接和切片
 * - Buffer 比较
 * - Hex 和 Base64 编码
 */

export class BufferUtils {
  static fromString(str: string, encoding: BufferEncoding = 'utf-8'): Buffer {
    return Buffer.from(str, encoding);
  }

  static toString(buffer: Buffer, encoding: BufferEncoding = 'utf-8'): string {
    return buffer.toString(encoding);
  }

  static concat(buffers: Buffer[]): Buffer {
    return Buffer.concat(buffers);
  }

  static equals(buf1: Buffer, buf2: Buffer): boolean {
    return buf1.equals(buf2);
  }

  static length(buffer: Buffer): number {
    return buffer.length;
  }

  static slice(buffer: Buffer, start: number, end?: number): Buffer {
    return buffer.slice(start, end);
  }

  static toHex(buffer: Buffer): string {
    return buffer.toString('hex');
  }

  static fromHex(hex: string): Buffer {
    return Buffer.from(hex, 'hex');
  }

  static toBase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  static fromBase64(base64: string): Buffer {
    return Buffer.from(base64, 'base64');
  }
}
