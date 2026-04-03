/**
 * 第4层：工具层 - 哈希工具
 *
 * 对应 Claude Code 的 src/tools/hasher.ts
 *
 * 功能：
 * - MD5 哈希
 * - SHA1/SHA256/SHA512 哈希
 * - HMAC 消息认证码
 * - 通用哈希接口
 */

import { createHash, createHmac } from 'crypto';

export class Hasher {
  static md5(data: string): string {
    return createHash('md5').update(data).digest('hex');
  }

  static sha1(data: string): string {
    return createHash('sha1').update(data).digest('hex');
  }

  static sha256(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }

  static sha512(data: string): string {
    return createHash('sha512').update(data).digest('hex');
  }

  static hmac(data: string, key: string, algorithm: string = 'sha256'): string {
    return createHmac(algorithm, key).update(data).digest('hex');
  }

  static hash(data: string, algorithm: string = 'sha256'): string {
    return createHash(algorithm).update(data).digest('hex');
  }
}
