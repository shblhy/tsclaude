/**
 * 第4层：工具层 - 权限检查器
 *
 * 对应 Claude Code 的 canUseTool() + PermissionMode 系统
 * 三种模式：default（询问）/ plan（只读）/ bypassPermissions（全允许）
 */
import type { Tool } from './base.js';
import type { Config } from '../infra/config.js';
import { loadPermissionRules, matchesRule, type PermissionRules } from './permission_rules.js';
import * as path from 'node:path';

export interface PermCheckResult {
  needAsk: boolean;
  description: string;
}

export class PermissionChecker {
  /** 本次会话已授权的工具调用（对应 sessionPermissions） */
  private sessionAllowed = new Set<string>();
  private rules: PermissionRules;

  constructor(private config: Config) {
    const settingsPath = path.join(process.env['HOME'] || '/tmp', '.tsclaude', 'settings.json');
    this.rules = loadPermissionRules(settingsPath);
  }

  check(tool: Tool, input: Record<string, unknown>): PermCheckResult {
    // 只读工具：始终允许（对应 isReadOnly() 短路优化）
    if (tool.isReadOnly()) {
      return { needAsk: false, description: '' };
    }

    // bypassPermissions：全部允许，不询问
    if (this.config.permissionMode === 'bypassPermissions') {
      return { needAsk: false, description: '' };
    }

    // plan 模式：拒绝一切写操作
    if (this.config.permissionMode === 'plan') {
      return {
        needAsk: true,
        description: `plan 模式不允许执行写操作 ${tool.name}`,
      };
    }

    // alwaysDeny 规则：立即拒绝
    for (const rule of this.rules.deny) {
      if (matchesRule(tool.name, input, rule)) {
        return { needAsk: true, description: `规则拒绝: ${rule}` };
      }
    }

    // alwaysAllow 规则：立即允许
    for (const rule of this.rules.allow) {
      if (matchesRule(tool.name, input, rule)) {
        return { needAsk: false, description: '' };
      }
    }

    // 检查会话授权缓存
    const key = sessionKey(tool.name, input);
    if (this.sessionAllowed.has(key)) {
      return { needAsk: false, description: '' };
    }

    // default 模式：询问用户
    const actionDesc = tool.describeAction
      ? tool.describeAction(input)
      : `执行 ${tool.name}(${JSON.stringify(input).slice(0, 80)})`;
    return {
      needAsk: true,
      description: actionDesc,
    };
  }

  /** 记录本次会话授权（用户选择 "本次会话允许"） */
  grantSession(toolName: string, input: Record<string, unknown>): void {
    this.sessionAllowed.add(sessionKey(toolName, input));
  }
}

function sessionKey(toolName: string, input: Record<string, unknown>): string {
  return `${toolName}:${JSON.stringify(input).slice(0, 50)}`;
}
