/**
 * 第1层：基础设施层 - 临时文件路径生成器
 *
 * 对应 Claude Code 的 tempfile.ts
 *
 * 核心职责：
 * - 生成临时文件路径
 * - 支持自定义前缀和扩展名
 * - 可选 contentHash：基于内容的稳定路径（跨进程一致）
 *   用于发送给 API 的内容，避免随机 UUID 破坏缓存前缀
 */

import { createHash, randomUUID } from 'crypto';
import { tmpdir } from 'os';
import { join } from 'path';

/**
 * 生成临时文件路径
 *
 * @param prefix 文件名前缀（默认 'claude-prompt'）
 * @param extension 文件扩展名（默认 '.md'）
 * @param options.contentHash 基于内容的稳定标识符（SHA-256 前 16 位）
 */
export function generateTempFilePath(
  prefix: string = 'claude-prompt',
  extension: string = '.md',
  options?: { contentHash?: string },
): string {
  const id = options?.contentHash
    ? createHash('sha256')
        .update(options.contentHash)
        .digest('hex')
        .slice(0, 16)
    : randomUUID();
  return join(tmpdir(), `${prefix}-${id}${extension}`);
}
