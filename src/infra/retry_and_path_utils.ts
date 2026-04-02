/**
 * 第1层：基础设施层 - 重试延迟计算器 + 路径安全工具
 *
 * 对应 Claude Code 的 api/withRetry.ts (getRetryDelay)
 * 和 path.ts (containsPathTraversal, normalizePathForConfigKey)
 *
 * 核心职责：
 * - 指数退避 + 随机抖动的重试延迟计算
 * - retry-after header 支持
 * - 路径遍历攻击检测（../ 或 ..\）
 * - 路径规范化用于 JSON 配置键（反斜杠 → 正斜杠）
 */

import { normalize } from 'node:path';

// ── 重试延迟 ──

export const BASE_DELAY_MS = 500;

/**
 * 计算重试延迟（指数退避 + 随机抖动）
 *
 * delay = min(BASE_DELAY * 2^(attempt-1), maxDelayMs) + jitter
 * jitter = random * 0.25 * baseDelay
 *
 * 如果提供了 retryAfterHeader（秒数），直接使用
 *
 * @param attempt 当前重试次数（从 1 开始）
 * @param retryAfterHeader retry-after 响应头值（秒数字符串）
 * @param maxDelayMs 最大延迟毫秒数，默认 32000
 */
export function getRetryDelay(
  attempt: number,
  retryAfterHeader?: string | null,
  maxDelayMs = 32000,
): number {
  if (retryAfterHeader) {
    const seconds = parseInt(retryAfterHeader, 10);
    if (!isNaN(seconds)) {
      return seconds * 1000;
    }
  }

  const baseDelay = Math.min(
    BASE_DELAY_MS * Math.pow(2, attempt - 1),
    maxDelayMs,
  );
  const jitter = Math.random() * 0.25 * baseDelay;
  return baseDelay + jitter;
}

// ── 路径安全 ──

/**
 * 检测路径是否包含目录遍历模式（../ 或 ..\）
 * 用于阻止路径遍历攻击
 */
export function containsPathTraversal(path: string): boolean {
  return /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(path);
}

/**
 * 规范化路径用于 JSON 配置键
 * Windows 路径可能有不一致的分隔符（C:\path vs C:/path）
 * 统一转为正斜杠以实现一致的 JSON 序列化
 */
export function normalizePathForConfigKey(path: string): string {
  const normalized = normalize(path);
  return normalized.replace(/\\/g, '/');
}
