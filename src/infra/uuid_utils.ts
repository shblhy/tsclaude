/**
 * 第1层：基础设施层 - UUID 验证与 Agent ID 生成
 *
 * 对应 Claude Code 的 uuid.ts
 *
 * 核心职责：
 * - UUID 格式验证
 * - Agent ID 生成（带可选标签前缀）
 */

import { randomBytes, type UUID } from 'crypto';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * 验证 UUID 格式
 * @returns 合法则返回 UUID 字符串，否则返回 null
 */
export function validateUuid(maybeUuid: unknown): UUID | null {
  if (typeof maybeUuid !== 'string') return null;
  return uuidRegex.test(maybeUuid) ? (maybeUuid as UUID) : null;
}

/**
 * 生成 Agent ID
 * 格式：a{label-}{16 hex chars}
 * 例：a1a2b3c4d5e6f7a8（无标签）、acompact-1a2b3c4d5e6f7a8（有标签）
 */
export function createAgentId(label?: string): string {
  const suffix = randomBytes(8).toString('hex');
  return label ? `a${label}-${suffix}` : `a${suffix}`;
}
