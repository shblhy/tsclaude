/**
 * 第1层：基础设施层 - 路径安全化
 *
 * 对应 Claude Code 的 sessionStoragePortable.ts 中的 sanitizePath
 *
 * 核心职责：
 * - 将任意字符串转为安全的目录/文件名
 * - 非字母数字字符替换为连字符
 * - 超长路径截断并附加哈希后缀保证唯一性
 */

import { djb2Hash } from './hash_utils.js';

const MAX_SANITIZED_LENGTH = 200;

/**
 * 将字符串转为安全的文件系统名称
 * 非 [a-zA-Z0-9] 字符替换为 '-'
 * 超过 MAX_SANITIZED_LENGTH 则截断并附加 djb2 哈希
 */
export function sanitizePath(name: string): string {
  const sanitized = name.replace(/[^a-zA-Z0-9]/g, '-');
  if (sanitized.length <= MAX_SANITIZED_LENGTH) {
    return sanitized;
  }
  const hash = Math.abs(djb2Hash(name)).toString(36);
  return `${sanitized.slice(0, MAX_SANITIZED_LENGTH)}-${hash}`;
}
