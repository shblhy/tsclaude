/**
 * 第3层：服务层 - 权限规则解析器
 *
 * 对应 Claude Code 的 src/utils/permissions/permissionRuleParser.ts
 *
 * 核心职责：
 * - 解析 "Tool(content)" 格式的权限规则字符串
 * - 处理内容中的括号和反斜杠转义
 * - 序列化权限规则值回字符串
 *
 * 规则格式：
 * - "Bash"                → { toolName: 'Bash' }
 * - "Bash(npm install)"   → { toolName: 'Bash', ruleContent: 'npm install' }
 * - "Bash()"  / "Bash(*)" → { toolName: 'Bash' } (工具级规则)
 *
 * 转义规则：
 * - \\ → 字面 \
 * - \( → 字面 (
 * - \) → 字面 )
 * - 转义顺序：escape 时先转义 \，再转义 (); unescape 时反过来
 */

export type PermissionRuleValue = {
  toolName: string;
  ruleContent?: string;
};

/**
 * 转义规则内容中的特殊字符（用于存储）
 * 顺序：先转义 \，再转义 ()
 */
export function escapeRuleContent(content: string): string {
  return content
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * 反转义规则内容中的特殊字符（用于解析）
 * 顺序：先反转义 ()，再反转义 \
 */
export function unescapeRuleContent(content: string): string {
  return content
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

/**
 * 解析权限规则字符串为结构化值
 *
 * @example
 * permissionRuleValueFromString('Bash') → { toolName: 'Bash' }
 * permissionRuleValueFromString('Bash(npm install)') → { toolName: 'Bash', ruleContent: 'npm install' }
 */
export function permissionRuleValueFromString(
  ruleString: string,
): PermissionRuleValue {
  const openParenIndex = findFirstUnescapedChar(ruleString, '(');
  if (openParenIndex === -1) {
    return { toolName: ruleString };
  }

  const closeParenIndex = findLastUnescapedChar(ruleString, ')');
  if (closeParenIndex === -1 || closeParenIndex <= openParenIndex) {
    return { toolName: ruleString };
  }

  // 闭括号必须在末尾
  if (closeParenIndex !== ruleString.length - 1) {
    return { toolName: ruleString };
  }

  const toolName = ruleString.substring(0, openParenIndex);
  const rawContent = ruleString.substring(openParenIndex + 1, closeParenIndex);

  // 缺少工具名
  if (!toolName) {
    return { toolName: ruleString };
  }

  // 空内容或单独通配符视为工具级规则
  if (rawContent === '' || rawContent === '*') {
    return { toolName };
  }

  const ruleContent = unescapeRuleContent(rawContent);
  return { toolName, ruleContent };
}

/**
 * 序列化权限规则值为字符串
 */
export function permissionRuleValueToString(
  ruleValue: PermissionRuleValue,
): string {
  if (!ruleValue.ruleContent) {
    return ruleValue.toolName;
  }
  const escapedContent = escapeRuleContent(ruleValue.ruleContent);
  return `${ruleValue.toolName}(${escapedContent})`;
}

// ── 内部函数 ─────────────────────────────────────────────────

/**
 * 查找第一个未转义的指定字符
 * 被奇数个反斜杠前缀的字符视为已转义
 */
function findFirstUnescapedChar(str: string, char: string): number {
  for (let i = 0; i < str.length; i++) {
    if (str[i] === char) {
      let backslashCount = 0;
      let j = i - 1;
      while (j >= 0 && str[j] === '\\') {
        backslashCount++;
        j--;
      }
      if (backslashCount % 2 === 0) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * 查找最后一个未转义的指定字符
 */
function findLastUnescapedChar(str: string, char: string): number {
  for (let i = str.length - 1; i >= 0; i--) {
    if (str[i] === char) {
      let backslashCount = 0;
      let j = i - 1;
      while (j >= 0 && str[j] === '\\') {
        backslashCount++;
        j--;
      }
      if (backslashCount % 2 === 0) {
        return i;
      }
    }
  }
  return -1;
}
