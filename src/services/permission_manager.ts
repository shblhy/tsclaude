/**
 * 第3层：服务层 - 权限管理器
 *
 * 对应 Claude Code 的 src/commands/permissions/ + PermissionRuleList
 *
 * 运行时管理工具权限规则：
 * - 查看当前 allow/deny 规则
 * - 添加/删除规则
 * - 持久化到 settings.json
 * - 格式化摘要输出
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface PermissionRules {
  allow: string[];
  deny: string[];
}

export class PermissionManager {
  private rules: PermissionRules;
  private settingsPath: string;

  constructor(settingsPath: string) {
    this.settingsPath = settingsPath;
    this.rules = this.load();
  }

  /** 获取当前规则 */
  getRules(): PermissionRules {
    return {
      allow: [...this.rules.allow],
      deny: [...this.rules.deny],
    };
  }

  /** 添加规则，返回 true 表示成功，false 表示已存在 */
  addRule(type: 'allow' | 'deny', rule: string): boolean {
    const list = this.rules[type];
    if (list.includes(rule)) return false;
    list.push(rule);
    return true;
  }

  /** 从 allow 和 deny 中删除规则，返回 true 表示找到并删除 */
  removeRule(rule: string): boolean {
    let found = false;
    const allowIdx = this.rules.allow.indexOf(rule);
    if (allowIdx !== -1) {
      this.rules.allow.splice(allowIdx, 1);
      found = true;
    }
    const denyIdx = this.rules.deny.indexOf(rule);
    if (denyIdx !== -1) {
      this.rules.deny.splice(denyIdx, 1);
      found = true;
    }
    return found;
  }

  /** 重置所有规则 */
  reset(): void {
    this.rules.allow = [];
    this.rules.deny = [];
  }

  /** 持久化到 settings.json（保留其他配置字段） */
  save(): void {
    let existing: Record<string, unknown> = {};
    try {
      existing = JSON.parse(fs.readFileSync(this.settingsPath, 'utf-8'));
    } catch { /* file doesn't exist or invalid */ }

    existing.permissions = {
      allow: [...this.rules.allow],
      deny: [...this.rules.deny],
    };

    const dir = path.dirname(this.settingsPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.settingsPath, JSON.stringify(existing, null, 2) + '\n', 'utf-8');
  }

  /** 格式化权限摘要 */
  formatSummary(currentMode: string): string {
    const lines: string[] = [];
    lines.push(`权限模式: ${currentMode}`);
    lines.push('');

    if (this.rules.allow.length > 0) {
      lines.push('允许规则 (allow):');
      for (const rule of this.rules.allow) {
        lines.push(`  + ${rule}`);
      }
    } else {
      lines.push('允许规则 (allow): 无');
    }
    lines.push('');

    if (this.rules.deny.length > 0) {
      lines.push('拒绝规则 (deny):');
      for (const rule of this.rules.deny) {
        lines.push(`  - ${rule}`);
      }
    } else {
      lines.push('拒绝规则 (deny): 无');
    }

    return lines.join('\n');
  }

  /** 从文件加载规则 */
  private load(): PermissionRules {
    try {
      const raw = JSON.parse(fs.readFileSync(this.settingsPath, 'utf-8'));
      const perms = raw?.permissions ?? {};
      return {
        allow: Array.isArray(perms.allow) ? [...perms.allow] : [],
        deny: Array.isArray(perms.deny) ? [...perms.deny] : [],
      };
    } catch {
      return { allow: [], deny: [] };
    }
  }
}
