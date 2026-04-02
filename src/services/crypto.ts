/**
 * 第3层：服务层 - Crypto
 *
 * 核心职责：
 * - 加密和哈希工具
 * - 随机数生成
 */

import { createHash, createHmac, randomBytes as nodeRandomBytes } from 'crypto';

export class Crypto {
  hash(data: string, algorithm: string = 'sha256'): string {
    return createHash(algorithm).update(data).digest('hex');
  }

  hmac(data: string, secret: string, algorithm: string = 'sha256'): string {
    return createHmac(algorithm, secret).update(data).digest('hex');
  }

  randomBytes(length: number): Buffer {
    return nodeRandomBytes(length);
  }

  randomString(length: number): string {
    return this.randomBytes(Math.ceil(length / 2))
      .toString('hex')
      .slice(0, length);
  }

  uuid(): string {
    const bytes = this.randomBytes(16);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = bytes.toString('hex');
    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20, 32),
    ].join('-');
  }

  base64Encode(data: string): string {
    return Buffer.from(data, 'utf-8').toString('base64');
  }

  base64Decode(data: string): string {
    return Buffer.from(data, 'base64').toString('utf-8');
  }
}
