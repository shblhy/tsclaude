/**
 * ShellRuleMatchEngine - Shell 权限规则匹配引擎
 *
 * 对应 Claude Code 安全系统第三层（命令层）的 shellRuleMatching 子系统
 *
 * 功能：
 * 1. 精确匹配：命令与规则完全一致
 * 2. 前缀通配：规则以 :* 结尾，匹配所有该前缀开头的命令
 * 3. Glob 通配：规则包含 * 字符，按 glob 语义匹配
 * 4. 工具模式解析：Bash(cmd:*)、Read(path:*) 等工具包装格式
 *
 * 用于 allow/deny 规则的命中判断，支持企业 MDM 策略和用户自定义规则。
 */

/** 匹配结果 */
export interface MatchResult {
  /** 是否命中 */
  matched: boolean;
  /** 命中的规则（未命中时为 undefined） */
  rule?: string;
  /** 匹配类型 */
  matchType?: 'exact' | 'prefix' | 'glob';
}

/**
 * ShellRuleMatchEngine
 *
 * 对 allow/deny 规则列表进行高效匹配，支持三种匹配策略。
 */
export class ShellRuleMatchEngine {
  /**
   * 将命令与规则列表进行匹配，返回第一个命中的结果
   *
   * @param command 待匹配的命令字符串
   * @param rules 规则列表（精确/前缀/glob）
   */
  match(command: string, rules: string[]): MatchResult {
    for (const rule of rules) {
      const result = this.matchSingle(command, rule);
      if (result.matched) {
        return result;
      }
    }
    return { matched: false };
  }

  /**
   * 检查命令是否命中 deny 列表
   */
  isDenied(command: string, denyRules: string[]): boolean {
    return this.match(command, denyRules).matched;
  }

  /**
   * 检查命令是否命中 allow 列表
   */
  isAllowed(command: string, allowRules: string[]): boolean {
    return this.match(command, allowRules).matched;
  }

  /**
   * 从 Bash(...) 包装格式中提取命令模式
   * Bash(git commit:*) -> git commit:*
   * Read(src/*.ts) -> null
   */
  extractBashCommand(pattern: string): string | null {
    const match = pattern.match(/^Bash\((.+)\)$/);
    return match ? match[1] : null;
  }

  // ── 私有方法 ──────────────────────────────────────────────────────────

  private matchSingle(command: string, rule: string): MatchResult {
    // 处理工具包装格式（Bash(cmd)、Read(path) 等）
    const normalizedRule = this.normalizeRule(rule);
    const normalizedCommand = this.normalizeCommand(command, rule);

    // 1. 前缀通配匹配（规则以 :* 结尾）
    if (normalizedRule.endsWith(':*')) {
      const prefix = normalizedRule.slice(0, -2);
      if (normalizedCommand.startsWith(prefix)) {
        return { matched: true, rule, matchType: 'prefix' };
      }
      return { matched: false };
    }

    // 2. Glob 通配匹配（规则包含 *）
    if (normalizedRule.includes('*')) {
      if (this.globMatch(normalizedCommand, normalizedRule)) {
        return { matched: true, rule, matchType: 'glob' };
      }
      return { matched: false };
    }

    // 3. 精确匹配
    if (normalizedCommand === normalizedRule) {
      return { matched: true, rule, matchType: 'exact' };
    }

    return { matched: false };
  }

  /**
   * 规范化规则字符串
   * Bash(git commit:*) -> git commit:*
   * Read(src/*.ts) -> src/*.ts
   * git status -> git status（不变）
   */
  private normalizeRule(rule: string): string {
    // 处理工具前缀：Bash(...) / Read(...) / Write(...) 等
    const toolMatch = rule.match(/^\w+\((.+)\)$/);
    if (toolMatch) {
      return toolMatch[1];
    }
    return rule;
  }

  /**
   * 规范化命令字符串以匹配对应规则格式
   */
  private normalizeCommand(command: string, rule: string): string {
    // 如果规则是工具包装格式，命令也可能是工具包装格式
    const toolMatch = rule.match(/^(\w+)\((.+)\)$/);
    if (toolMatch) {
      // 尝试提取命令中工具括号内的内容
      const cmdToolMatch = command.match(/^\w+\((.+)\)$/);
      if (cmdToolMatch) {
        return cmdToolMatch[1];
      }
      // 命令没有括号，直接用命令（用于 Bash(git:*) 匹配 git status 的情况）
      return command;
    }
    return command;
  }

  /**
   * Glob 模式匹配
   * 将 glob 模式中的 * 转换为正则表达式 [^/]* 进行匹配
   */
  private globMatch(str: string, pattern: string): boolean {
    // 将 glob 模式转为正则：* 匹配除路径分隔符以外的任意字符
    const escaped = pattern
      .replace(/[.+^${}()|[\]\\]/g, '\\$&') // 转义特殊字符
      .replace(/\*/g, '[^/]*'); // * 转为 [^/]*

    const regex = new RegExp(`^${escaped}$`);
    return regex.test(str);
  }
}
