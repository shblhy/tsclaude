/**
 * PermissionRuleEvaluator - 权限规则评估器
 *
 * 实现 Claude Code 权限系统的核心规则匹配逻辑：
 * - 精确工具名匹配（"Bash"、"Read"）
 * - Bash 命令前缀匹配（"Bash(rm:*)"）
 * - 通配符 "*" 匹配所有工具
 * - deny 优先于 allow（先拒后允设计哲学）
 *
 * 对应 Claude Code 权限系统中的 dm8()（deny检查）和 EZK()（allow检查）。
 */

export interface PermissionRules {
  allow: string[];
  deny: string[];
}

export type EvaluationResult = 'allow' | 'deny' | undefined;

export class PermissionRuleEvaluator {
  /**
   * 判断工具调用是否匹配规则模式
   *
   * 支持：
   * - 精确匹配 "Read" → 匹配 "Read"
   * - 通配符 "*" → 匹配所有
   * - 命令模式 "Bash(prefix:*)" → 匹配 "Bash(prefix ...)" 调用
   */
  matchesRule(toolCall: string, rulePattern: string): boolean {
    if (rulePattern === '*') return true;

    // 解析命令模式 Bash(prefix:*)
    const cmdPatternMatch = rulePattern.match(/^(\w+)\((.+):?\*\)$/);
    if (cmdPatternMatch) {
      const [, toolName, prefix] = cmdPatternMatch;
      const callMatch = toolCall.match(/^(\w+)\((.+)\)$/);
      if (!callMatch) return false;
      const [, callTool, callArgs] = callMatch;
      return callTool === toolName && callArgs.startsWith(prefix.replace(/:$/, ''));
    }

    return toolCall === rulePattern;
  }

  /** 评估工具调用：deny 优先，返回 'allow' | 'deny' | undefined */
  evaluate(toolCall: string, rules: PermissionRules): EvaluationResult {
    const denied = rules.deny.some(r => this.matchesRule(toolCall, r));
    if (denied) return 'deny';

    const allowed = rules.allow.some(r => this.matchesRule(toolCall, r));
    if (allowed) return 'allow';

    return undefined;
  }

  /** 是否被任一 deny 规则命中 */
  isDenied(toolCall: string, rules: PermissionRules): boolean {
    return rules.deny.some(r => this.matchesRule(toolCall, r));
  }

  /** 是否被 allow 规则命中且未被 deny 规则命中 */
  isAllowed(toolCall: string, rules: PermissionRules): boolean {
    if (this.isDenied(toolCall, rules)) return false;
    return rules.allow.some(r => this.matchesRule(toolCall, r));
  }
}
