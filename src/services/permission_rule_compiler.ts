/**
 * PermissionRuleCompiler
 *
 * 对应 Claude Code 的 shellRuleMatching 机制：
 * 将 allow/deny 规则字符串编译为可高效匹配的规则对象。
 *
 * 规则格式：
 *   "Read"              - 匹配工具名（任意参数）
 *   "Bash(git:*)"       - 匹配以 "git" 开头的 Bash 命令（前缀通配）
 *   "Bash(ls -la)"      - 精确匹配 Bash 命令参数
 *   "WebFetch(*.github.com)" - 域名通配匹配
 */

export interface CompiledRule {
  /** 原始规则字符串 */
  raw: string;
  /** 工具名 */
  toolName: string;
  /**
   * 参数匹配函数，undefined 表示匹配任意参数
   */
  argPattern: ((arg: string) => boolean) | undefined;
}

export class PermissionRuleCompiler {
  /**
   * 将单个规则字符串编译为 CompiledRule 对象。
   * 空字符串返回 null（调用方过滤）。
   */
  compile(ruleStr: string): CompiledRule {
    const trimmed = ruleStr.trim();
    const parenIdx = trimmed.indexOf('(');

    if (parenIdx === -1) {
      // 简单工具名规则：匹配任意参数
      return {
        raw: trimmed,
        toolName: trimmed,
        argPattern: undefined,
      };
    }

    const toolName = trimmed.slice(0, parenIdx).trim();
    const argPart = trimmed.slice(parenIdx + 1, trimmed.endsWith(')') ? trimmed.length - 1 : undefined);

    const argPattern = this.buildArgPattern(argPart);

    return { raw: trimmed, toolName, argPattern };
  }

  /** 根据参数模式字符串构建匹配函数 */
  private buildArgPattern(pattern: string): (arg: string) => boolean {
    // 前缀通配：git:* → 匹配以 "git" 开头的命令
    if (pattern.endsWith(':*')) {
      const prefix = pattern.slice(0, -2);
      return (arg: string) => arg.startsWith(prefix);
    }

    // 域名通配：*.github.com → 匹配该域名或子域名
    if (pattern.startsWith('*.')) {
      const domain = pattern.slice(2); // "github.com"
      return (arg: string) => {
        try {
          const url = new URL(arg);
          return url.hostname === domain || url.hostname.endsWith('.' + domain);
        } catch {
          return false;
        }
      };
    }

    // 精确匹配
    return (arg: string) => arg === pattern;
  }

  /**
   * 检查 CompiledRule 是否匹配给定的工具名和参数。
   */
  matches(rule: CompiledRule, toolName: string, arg: string): boolean {
    if (rule.toolName !== toolName) return false;
    if (rule.argPattern === undefined) return true;
    return rule.argPattern(arg);
  }

  /**
   * 将规则字符串数组批量编译，过滤空字符串。
   */
  compileAll(ruleStrs: string[]): CompiledRule[] {
    return ruleStrs
      .filter(s => s.trim().length > 0)
      .map(s => this.compile(s));
  }

  /**
   * 检查规则列表中是否有任意一条规则匹配。
   */
  anyMatch(rules: CompiledRule[], toolName: string, arg: string): boolean {
    return rules.some(r => this.matches(r, toolName, arg));
  }
}
