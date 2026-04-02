/**
 * 第3层：服务层 - 确定性 Agent ID 系统
 *
 * 对应 Claude Code 的 src/utils/agentId.ts
 *
 * 核心职责：
 * - Agent ID 格式化与解析：agentName@teamName
 * - Request ID 生成与解析：requestType-timestamp@agentId
 *
 * 确定性 ID 的优势：
 * - 可重现：同名 agent 在同一 team 中总是相同 ID
 * - 人可读：便于调试（如 tester@my-project）
 * - 可预测：team lead 可直接计算 teammate 的 ID
 */

/**
 * 格式化 Agent ID：agentName@teamName
 */
export function formatAgentId(agentName: string, teamName: string): string {
  return `${agentName}@${teamName}`;
}

/**
 * 解析 Agent ID 为组成部分
 * 以第一个 @ 为分隔符
 * @returns null 如果 ID 中不包含 @
 */
export function parseAgentId(
  agentId: string,
): { agentName: string; teamName: string } | null {
  const atIndex = agentId.indexOf('@');
  if (atIndex === -1) {
    return null;
  }
  return {
    agentName: agentId.slice(0, atIndex),
    teamName: agentId.slice(atIndex + 1),
  };
}

/**
 * 生成 Request ID：requestType-timestamp@agentId
 */
export function generateRequestId(
  requestType: string,
  agentId: string,
): string {
  const timestamp = Date.now();
  return `${requestType}-${timestamp}@${agentId}`;
}

/**
 * 解析 Request ID 为组成部分
 * 格式：requestType-timestamp@agentId
 * @returns null 如果格式不匹配
 */
export function parseRequestId(
  requestId: string,
): { requestType: string; timestamp: number; agentId: string } | null {
  const atIndex = requestId.indexOf('@');
  if (atIndex === -1) {
    return null;
  }

  const prefix = requestId.slice(0, atIndex);
  const agentId = requestId.slice(atIndex + 1);

  const lastDashIndex = prefix.lastIndexOf('-');
  if (lastDashIndex === -1) {
    return null;
  }

  const requestType = prefix.slice(0, lastDashIndex);
  const timestampStr = prefix.slice(lastDashIndex + 1);
  const timestamp = parseInt(timestampStr, 10);

  if (isNaN(timestamp)) {
    return null;
  }

  return { requestType, timestamp, agentId };
}
