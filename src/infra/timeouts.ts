/**
 * 第1层：基础设施层 - Bash 超时配置
 *
 * 对应 Claude Code 的 timeouts.ts
 *
 * 核心职责：
 * - 从环境变量读取 Bash 操作的默认/最大超时
 * - 保证 max >= default
 */

const DEFAULT_TIMEOUT_MS = 120_000; // 2 分钟
const MAX_TIMEOUT_MS = 600_000;     // 10 分钟

type EnvLike = Record<string, string | undefined>;

/**
 * 获取 Bash 操作的默认超时（毫秒）
 * 检查 BASH_DEFAULT_TIMEOUT_MS 环境变量，默认 2 分钟
 */
export function getDefaultBashTimeoutMs(env: EnvLike = process.env): number {
  const envValue = env.BASH_DEFAULT_TIMEOUT_MS;
  if (envValue) {
    const parsed = parseInt(envValue, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_TIMEOUT_MS;
}

/**
 * 获取 Bash 操作的最大超时（毫秒）
 * 检查 BASH_MAX_TIMEOUT_MS 环境变量，默认 10 分钟
 * 保证 max >= default
 */
export function getMaxBashTimeoutMs(env: EnvLike = process.env): number {
  const envValue = env.BASH_MAX_TIMEOUT_MS;
  if (envValue) {
    const parsed = parseInt(envValue, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return Math.max(parsed, getDefaultBashTimeoutMs(env));
    }
  }
  return Math.max(MAX_TIMEOUT_MS, getDefaultBashTimeoutMs(env));
}
