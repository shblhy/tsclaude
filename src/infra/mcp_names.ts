/**
 * 第1层：基础设施层 - MCP 名称工具
 *
 * 对应 Claude Code 的 normalization.ts + mcpStringUtils.ts
 *
 * 核心职责：
 * - MCP 服务器/工具名称规范化（符合 API 模式 ^[a-zA-Z0-9_-]{1,64}$）
 * - 解析 mcp__server__tool 格式字符串
 * - 构建/提取 MCP 工具显示名称
 */

// claude.ai 服务器名以此前缀开头
const CLAUDEAI_SERVER_PREFIX = 'claude.ai ';

/**
 * 规范化名称为 MCP 兼容格式
 * 将无效字符替换为下划线
 * 对 claude.ai 前缀的名称额外合并连续下划线并去除首尾下划线
 */
export function normalizeNameForMCP(name: string): string {
  let normalized = name.replace(/[^a-zA-Z0-9_-]/g, '_');
  if (name.startsWith(CLAUDEAI_SERVER_PREFIX)) {
    normalized = normalized.replace(/_+/g, '_').replace(/^_|_$/g, '');
  }
  return normalized;
}

/**
 * 从 mcp__server__tool 格式字符串中提取服务器和工具信息
 * @returns 服务器名和工具名，非 MCP 格式返回 null
 */
export function mcpInfoFromString(toolString: string): {
  serverName: string;
  toolName: string | undefined;
} | null {
  const parts = toolString.split('__');
  const [mcpPart, serverName, ...toolNameParts] = parts;
  if (mcpPart !== 'mcp' || !serverName) {
    return null;
  }
  // 合并工具名部分以保留双下划线
  const toolName =
    toolNameParts.length > 0 ? toolNameParts.join('__') : undefined;
  return { serverName, toolName };
}

/**
 * 生成 MCP 工具名称前缀
 */
export function getMcpPrefix(serverName: string): string {
  return `mcp__${normalizeNameForMCP(serverName)}__`;
}

/**
 * 构建完整的 MCP 工具名称
 * @example buildMcpToolName('github', 'create_issue') → 'mcp__github__create_issue'
 */
export function buildMcpToolName(serverName: string, toolName: string): string {
  return `${getMcpPrefix(serverName)}${normalizeNameForMCP(toolName)}`;
}

/**
 * 从完整 MCP 工具名称中提取显示名
 * @example getMcpDisplayName('mcp__github__create_issue', 'github') → 'create_issue'
 */
export function getMcpDisplayName(
  fullName: string,
  serverName: string,
): string {
  const prefix = `mcp__${normalizeNameForMCP(serverName)}__`;
  return fullName.replace(prefix, '');
}

/**
 * 从用户可见名称中提取工具显示名
 * @example extractMcpToolDisplayName('github - Create Issue (MCP)') → 'Create Issue'
 */
export function extractMcpToolDisplayName(userFacingName: string): string {
  // 去除 (MCP) 后缀
  let withoutSuffix = userFacingName.replace(/\s*\(MCP\)\s*$/, '').trim();

  // 去除服务器前缀（ " - " 之前的部分）
  const dashIndex = withoutSuffix.indexOf(' - ');
  if (dashIndex !== -1) {
    return withoutSuffix.substring(dashIndex + 3).trim();
  }

  return withoutSuffix;
}
