/**
 * 第3层：服务层 - 权限评估器
 *
 * 实时评估工具调用是否允许：
 * - 检查 allow/deny 规则
 * - 支持通配符和模式匹配
 * - deny 优先于 allow
 * - 返回决策和原因
 */

export interface PermissionRules {
  allow: string[];
  deny: string[];
}

export type PermissionDecision = 'allow' | 'deny' | 'ask';

export interface EvaluationResult {
  decision: PermissionDecision;
  reason: string;
}

export class PermissionEvaluator {
  constructor(private rules: PermissionRules) {}

  evaluate(toolName: string, context?: string): EvaluationResult {
    const fullContext = context ? `${toolName}:${context}` : toolName;

    for (const rule of this.rules.deny) {
      if (this.matches(rule, toolName, context)) {
        return {
          decision: 'deny',
          reason: `Denied by rule: ${rule}`,
        };
      }
    }

    for (const rule of this.rules.allow) {
      if (this.matches(rule, toolName, context)) {
        return {
          decision: 'allow',
          reason: `Allowed by rule: ${rule}`,
        };
      }
    }

    return {
      decision: 'ask',
      reason: 'No matching rule, requires user approval',
    };
  }

  private matches(rule: string, toolName: string, context?: string): boolean {
    if (rule === '*') return true;
    if (rule === toolName) return true;

    if (rule.includes(':')) {
      const [ruleTool, rulePattern] = rule.split(':', 2);
      if (ruleTool !== toolName) return false;
      if (!context) return false;
      return this.matchPattern(rulePattern, context);
    }

    return false;
  }

  private matchPattern(pattern: string, value: string): boolean {
    if (pattern === '*') return true;
    if (!pattern.includes('*')) return pattern === value;

    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
    );
    return regex.test(value);
  }
}
