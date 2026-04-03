/**
 * 第1层：基础设施层 - Hasher
 *
 * 对应 Claude Code 的 hasher.ts
 *
 * 核心职责：
 * - 哈希计算：MD5/SHA1/SHA256/SHA512
 * - HMAC 签名：基于密钥的消息认证码
 * - 通用哈希：支持自定义算法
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
