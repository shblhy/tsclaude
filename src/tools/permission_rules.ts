/**
 * 第4层：工具层 - 权限规则
 *
 * 对应 Claude Code 的 alwaysAllow / alwaysDeny 配置
 * 从 ~/.tsclaude/settings.json 加载永久权限规则
 *
 * 规则格式：
 * - "Bash"         → 匹配所有 Bash 调用
 * - "Bash(*)"      → 同上
 * - "Bash(git *)"  → 匹配 command 参数以 "git " 开头的 Bash 调用
 * - "Bash(git log:*)" → 匹配 command 参数以 "git log" 开头
 */
import * as fs from 'node:fs';

export interface PermissionRules {
  allow: string[];
  deny:  string[];
}

/** 从配置文件加载权限规则 */
export function loadPermissionRules(filePath: string): PermissionRules {
  try {
    if (!fs.existsSync(filePath)) {
      return { allow: [], deny: [] };
    }
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const perms = raw?.permissions ?? {};
    return {
      allow: Array.isArray(perms.allow) ? perms.allow : [],
      deny:  Array.isArray(perms.deny)  ? perms.deny  : [],
    };
  } catch {
    return { allow: [], deny: [] };
  }
}

/**
 * 检查工具调用是否匹配某条规则
 *
 * 规则格式：ToolName 或 ToolName(pattern)
 * pattern 中 * 匹配任意字符，: 等价于空格（Claude Code 兼容）
 */
export function matchesRule(
  toolName: string,
  input: Record<string, unknown>,
  rule: string,
): boolean {
  const m = rule.match(/^(\w+)(?:\((.+)\))?$/);
  if (!m) return false;

  const [, ruleTool, rulePattern] = m;
  if (ruleTool !== toolName) return false;

  // 无参数模式：只匹配工具名
  if (!rulePattern || rulePattern === '*') return true;

  // 有参数模式：取第一个有意义的参数值进行匹配
  const argValue = getFirstArg(toolName, input);
  if (!argValue) return false;

  // 将规则 pattern 中的 : 当作空格，* 当通配符
  const normalized = rulePattern.replace(/:/g, ' ').replace(/\s+/g, ' ').trim();
  const regex = new RegExp(
    '^' + normalized.replace(/[.*+?^${}()|[\]\\]/g, (ch) =>
      ch === '*' ? '.*' : '\\' + ch
    ) + '$'
  );

  return regex.test(argValue);
}

/** 获取工具的主要参数值 */
function getFirstArg(toolName: string, input: Record<string, unknown>): string {
  switch (toolName) {
    case 'Bash':
      return String(input['command'] ?? '');
    case 'Read':
    case 'Write':
    case 'Edit':
      return String(input['file_path'] ?? '');
    case 'Glob':
    case 'Grep':
      return String(input['pattern'] ?? '');
    default:
      return JSON.stringify(input);
  }
}
