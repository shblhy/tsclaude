/**
 * 第1层：基础设施层 - 哈希工具
 *
 * 对应 Claude Code 的 hash.ts
 *
 * 核心职责：
 * - djb2Hash: 快速非加密哈希（确定性，跨运行时稳定）
 * - hashContent: 内容变更检测哈希（sha256）
 * - hashPair: 双字符串哈希（避免中间字符串分配）
 */

import { createHash } from 'crypto';

/**
 * djb2 字符串哈希 — 快速非加密哈希，返回 32 位有符号整数
 * 确定性，跨运行时稳定
 */
export function djb2Hash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return hash;
}

/**
 * 内容哈希（sha256），用于变更检测
 */
export function hashContent(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

/**
 * 双字符串哈希，避免拼接临时字符串
 * 使用 null 分隔符区分 ("ts","code") 和 ("tsc","ode")
 */
export function hashPair(a: string, b: string): string {
  return createHash('sha256')
    .update(a)
    .update('\0')
    .update(b)
    .digest('hex');
}
