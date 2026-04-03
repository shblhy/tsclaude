/**
 * 第1层：基础设施层 - Compressor
 *
 * 对应 Claude Code 的 compressor.ts
 *
 * 核心职责：
 * - 数据压缩：gzip/deflate 压缩
 * - 数据解压：gunzip/inflate 解压
 * - 异步处理：基于 Promise 的异步 API
 */

import { gzip, gunzip, deflate, inflate } from 'zlib';
import { promisify } from 'util';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);
const deflateAsync = promisify(deflate);
const inflateAsync = promisify(inflate);

export class Compressor {
  static async compress(data: string): Promise<Buffer> {
    return gzipAsync(Buffer.from(data));
  }

  static async decompress(data: Buffer): Promise<string> {
    const result = await gunzipAsync(data);
    return result.toString('utf-8');
  }

  static async gzip(data: string): Promise<Buffer> {
    return gzipAsync(Buffer.from(data));
  }

  static async gunzip(data: Buffer): Promise<string> {
    const result = await gunzipAsync(data);
    return result.toString('utf-8');
  }

  static async deflate(data: string): Promise<Buffer> {
    return deflateAsync(Buffer.from(data));
  }

  static async inflate(data: Buffer): Promise<string> {
    const result = await inflateAsync(data);
    return result.toString('utf-8');
  }
}
