/**
 * 第3层：服务层 - 权限规则 Glob 匹配器
 *
 * 对应 Claude Code 的 shellRuleMatching 权限规则匹配
 * 支持 Bash(cmd:*) 格式的 allow/deny 规则匹配
 */

export class PermissionRuleGlobMatcher {
  /**
   * 判断规则 rule 是否匹配调用 call
   * 支持格式：
   *   - "*"               全通配
   *   - "Read"            精确工具名匹配
   *   - "Bash(*)"         Bash 全通配
   *   - "Bash(git:*)"     Bash 命令前缀匹配
   *   - "Bash(ls)"        Bash 精确命令匹配
   *   - "WebFetch(domain:example.com)" 域名精确匹配
   */
  matches(rule: string, call: string): boolean {
    // wildcard
    if (rule === '*') return true;

    // parameterized rule: e.g. Bash(git:*) or Read(path:*)
    const ruleParam = this.parseParamRule(rule);
    const callParam = this.parseParamRule(call);

    if (ruleParam && callParam) {
      // both have params
      if (ruleParam.tool !== callParam.tool) return false;
      return this.matchParam(ruleParam.param, callParam.param);
    }

    // one has params but other doesn't
    if (ruleParam || callParam) return false;

    // plain name match
    return rule === call;
  }

  matchesAny(rules: string[], call: string): boolean {
    return rules.some(r => this.matches(r, call));
  }

  extractToolName(pattern: string): string {
    const idx = pattern.indexOf('(');
    return idx === -1 ? pattern : pattern.slice(0, idx);
  }

  isWildcard(pattern: string): boolean {
    if (pattern === '*') return true;
    const parsed = this.parseParamRule(pattern);
    if (!parsed) return false;
    return parsed.param === '*';
  }

  private parseParamRule(
    s: string,
  ): { tool: string; param: string } | null {
    const start = s.indexOf('(');
    const end = s.lastIndexOf(')');
    if (start === -1 || end === -1 || end < start) return null;
    return {
      tool: s.slice(0, start),
      param: s.slice(start + 1, end),
    };
  }

  private matchParam(ruleParam: string, callParam: string): boolean {
    // wildcard
    if (ruleParam === '*') return true;

    // prefix match: "git:*" matches "git status"
    if (ruleParam.endsWith(':*')) {
      const prefix = ruleParam.slice(0, -2); // remove ":*"
      return callParam === prefix || callParam.startsWith(prefix + ' ');
    }

    // domain match: "domain:example.com" exact
    // exact param match
    return ruleParam === callParam;
  }
}
