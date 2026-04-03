/**
 * PermissionRuleEngine - 权限规则匹配引擎
 *
 * 对应 Claude Code 的 shellRuleMatching + dm8()/EZK() 权限决策逻辑
 *
 * 决策流程（Claude Code 的"先拒后允"原则）：
 * 1. 检查 deny 规则：命中 → Deny（拒绝）
 * 2. 检查 allow 规则：命中 → Allow（允许）
 * 3. 两者都不命中 → Ask（询问用户）
 *
 * 规则格式：
 * - "ToolName"         → 匹配该工具的所有调用
 * - "ToolName(content)"→ 匹配工具名 + 内容前缀（支持 * 通配符）
 * - "*"               → 匹配所有工具
 */

export enum PermissionDecision {
  Allow = 'allow',
  Deny = 'deny',
  Ask = 'ask',
}

export interface PermissionRules {
  allow: string[];
  deny: string[];
}

/** 解析规则字符串为工具名 + 内容规则 */
interface ParsedRule {
  toolName: string;         // 工具名（或 '*'）
  contentPattern?: string;  // 内容匹配模式（可选）
}

function parseRule(rule: string): ParsedRule {
  const match = rule.match(/^([^(]+)(?:\((.+)\))?$/);
  if (!match) return { toolName: rule };
  const toolName = match[1]!.trim();
  const content = match[2] !== undefined ? match[2]!.trim() : undefined;
  return { toolName, contentPattern: content };
}

/**
 * 检查工具调用内容是否匹配规则内容模式
 * 支持 * 通配符（前缀匹配）
 */
function matchesContent(content: string, pattern: string): boolean {
  const trimmedContent = content.trim();
  const trimmedPattern = pattern.trim();

  // 精确匹配
  if (trimmedContent === trimmedPattern) return true;

  // 通配符：末尾 * 匹配前缀
  if (trimmedPattern.endsWith('*')) {
    const prefix = trimmedPattern.slice(0, -1);
    return trimmedContent.startsWith(prefix);
  }

  // 开头 * 匹配后缀
  if (trimmedPattern.startsWith('*')) {
    const suffix = trimmedPattern.slice(1);
    return trimmedContent.endsWith(suffix);
  }

  return false;
}

/**
 * 检查工具调用是否命中某条规则
 */
function matchesRule(toolName: string, content: string, rule: string): boolean {
  // 全局通配符
  if (rule === '*') return true;

  const parsed = parseRule(rule);

  // 工具名不匹配
  if (parsed.toolName !== toolName) return false;

  // 仅工具名规则（无内容限制）
  if (parsed.contentPattern === undefined) return true;

  // 工具名 + 内容规则
  return matchesContent(content, parsed.contentPattern);
}

export class PermissionRuleEngine {
  private readonly allow: string[];
  private readonly deny: string[];

  constructor(rules: PermissionRules) {
    this.allow = rules.allow;
    this.deny = rules.deny;
  }

  /**
   * 检查工具调用的权限决策
   * 先检查 deny（拒绝优先），再检查 allow，最后返回 Ask
   */
  check(toolName: string, content: string): PermissionDecision {
    // 1. Deny 优先
    for (const rule of this.deny) {
      if (matchesRule(toolName, content, rule)) {
        return PermissionDecision.Deny;
      }
    }

    // 2. Allow
    for (const rule of this.allow) {
      if (matchesRule(toolName, content, rule)) {
        return PermissionDecision.Allow;
      }
    }

    // 3. 默认询问
    return PermissionDecision.Ask;
  }

  /**
   * 获取命中的规则字符串
   * 用于日志/调试：展示是哪条规则决定了结果
   */
  getMatchedRule(toolName: string, content: string, listType: 'allow' | 'deny'): string | null {
    const list = listType === 'allow' ? this.allow : this.deny;
    for (const rule of list) {
      if (matchesRule(toolName, content, rule)) {
        return rule;
      }
    }
    return null;
  }
}
