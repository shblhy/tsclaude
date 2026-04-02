/**
 * 第3层：服务层 - 通配符模式匹配器
 *
 * 对应 Claude Code 的 src/utils/permissions/shellRuleMatching.ts
 *
 * 核心职责：
 * - 检测模式中是否包含未转义的通配符
 * - 通配符模式匹配（* 匹配任意字符序列，支持 \* 和 \\ 转义）
 * - 权限规则解析（exact / prefix / wildcard 三种类型）
 * - 命令与规则的匹配判断
 */

// ── 内部常量 ─────────────────────────────────────────────────

const ESCAPED_STAR_PLACEHOLDER = '\x00ESCAPED_STAR\x00';
const ESCAPED_BACKSLASH_PLACEHOLDER = '\x00ESCAPED_BACKSLASH\x00';
const ESCAPED_STAR_PLACEHOLDER_RE = new RegExp(ESCAPED_STAR_PLACEHOLDER, 'g');
const ESCAPED_BACKSLASH_PLACEHOLDER_RE = new RegExp(
  ESCAPED_BACKSLASH_PLACEHOLDER,
  'g',
);

// ── 类型定义 ─────────────────────────────────────────────────

export type PermissionRule =
  | { type: 'exact'; command: string }
  | { type: 'prefix'; prefix: string }
  | { type: 'wildcard'; pattern: string };

// ── 导出函数 ─────────────────────────────────────────────────

/**
 * 检测模式是否包含未转义的通配符 *
 *
 * 规则：
 * - 以 :* 结尾的是旧版前缀语法，不算通配符
 * - \* 是转义的字面 *，不算通配符
 * - \\* 中 \\ 被转义为字面 \，后面的 * 仍是通配符
 */
export function hasWildcards(pattern: string): boolean {
  if (pattern.endsWith(':*')) {
    return false;
  }
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '*') {
      let backslashCount = 0;
      let j = i - 1;
      while (j >= 0 && pattern[j] === '\\') {
        backslashCount++;
        j--;
      }
      if (backslashCount % 2 === 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 通配符模式匹配
 *
 * * 匹配任意字符序列（含空字符串）
 * \* 匹配字面 *
 * \\ 匹配字面 \
 *
 * 特殊行为：当模式以 " *" 结尾且只有一个未转义 *，
 * 则尾部的空格+参数是可选的（如 "git *" 匹配 "git"）
 */
export function matchWildcardPattern(
  pattern: string,
  command: string,
  caseInsensitive = false,
): boolean {
  const trimmedPattern = pattern.trim();

  // 处理转义序列：\* 和 \\
  let processed = '';
  let i = 0;
  while (i < trimmedPattern.length) {
    const char = trimmedPattern[i]!;
    if (char === '\\' && i + 1 < trimmedPattern.length) {
      const nextChar = trimmedPattern[i + 1];
      if (nextChar === '*') {
        processed += ESCAPED_STAR_PLACEHOLDER;
        i += 2;
        continue;
      } else if (nextChar === '\\') {
        processed += ESCAPED_BACKSLASH_PLACEHOLDER;
        i += 2;
        continue;
      }
    }
    processed += char;
    i++;
  }

  // 转义正则特殊字符（除 * 外）
  const escaped = processed.replace(/[.+?^${}()|[\]\\'"]/g, '\\$&');

  // 将未转义的 * 转为 .*
  const withWildcards = escaped.replace(/\*/g, '.*');

  // 将占位符恢复为转义后的正则字面量
  let regexPattern = withWildcards
    .replace(ESCAPED_STAR_PLACEHOLDER_RE, '\\*')
    .replace(ESCAPED_BACKSLASH_PLACEHOLDER_RE, '\\\\');

  // 尾部 " *" 且仅有一个未转义 * 时，使尾部参数可选
  const unescapedStarCount = (processed.match(/\*/g) || []).length;
  if (regexPattern.endsWith(' .*') && unescapedStarCount === 1) {
    regexPattern = regexPattern.slice(0, -3) + '( .*)?';
  }

  const flags = 's' + (caseInsensitive ? 'i' : '');
  const regex = new RegExp(`^${regexPattern}$`, flags);
  return regex.test(command);
}

/**
 * 解析权限规则字符串为结构化类型
 *
 * - "npm:*"     → { type: 'prefix', prefix: 'npm' }
 * - "git *"     → { type: 'wildcard', pattern: 'git *' }
 * - "git add"   → { type: 'exact', command: 'git add' }
 */
export function parsePermissionRule(permissionRule: string): PermissionRule {
  // 检查旧版 :* 前缀语法
  const prefixMatch = permissionRule.match(/^(.+):\*$/);
  if (prefixMatch) {
    return { type: 'prefix', prefix: prefixMatch[1]! };
  }

  // 检查通配符语法
  if (hasWildcards(permissionRule)) {
    return { type: 'wildcard', pattern: permissionRule };
  }

  // 精确匹配
  return { type: 'exact', command: permissionRule };
}

/**
 * 将命令与解析后的权限规则进行匹配
 */
export function matchPermissionRule(
  rule: PermissionRule,
  command: string,
): boolean {
  switch (rule.type) {
    case 'exact':
      return command === rule.command;
    case 'prefix':
      return command === rule.prefix || command.startsWith(rule.prefix + ' ');
    case 'wildcard':
      return matchWildcardPattern(rule.pattern, command);
  }
}
