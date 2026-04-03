/**
 * PermissionSystem - 权限系统
 *
 * 对应 Claude Code 的 src/utils/permissions/
 * 用于控制工具执行的安全性
 */

export type PermissionMode = 'auto' | 'deny' | 'whitelist';

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
}

export interface PermissionValidator {
  (tool: string, input: any): Promise<PermissionResult>;
}

export interface PermissionOptions {
  mode: PermissionMode;
  allowedTools?: string[];
  deniedTools?: string[];
  validator?: PermissionValidator;
}

export interface PermissionRecord {
  tool: string;
  input: any;
  allowed: boolean;
  timestamp: number;
}

export class PermissionSystem {
  private history: PermissionRecord[] = [];

  constructor(private options: PermissionOptions) {}

  /**
   * 检查工具执行权限
   */
  async checkPermission(tool: string, input: any): Promise<PermissionResult> {
    let result: PermissionResult;

    // 检查黑名单
    if (this.options.deniedTools?.includes(tool)) {
      result = { allowed: false, reason: 'Tool is blacklisted' };
    }
    // 检查模式
    else if (this.options.mode === 'deny') {
      result = { allowed: false, reason: 'All tools denied' };
    }
    else if (this.options.mode === 'whitelist') {
      result = this.options.allowedTools?.includes(tool)
        ? { allowed: true }
        : { allowed: false, reason: 'Tool not in whitelist' };
    }
    // 自定义验证器
    else if (this.options.validator) {
      result = await this.options.validator(tool, input);
    }
    // 默认允许
    else {
      result = { allowed: true };
    }

    // 记录历史
    this.history.push({
      tool,
      input,
      allowed: result.allowed,
      timestamp: Date.now()
    });

    return result;
  }

  /**
   * 获取权限检查历史
   */
  getHistory(): PermissionRecord[] {
    return [...this.history];
  }

  /**
   * 清空历史
   */
  clearHistory(): void {
    this.history = [];
  }
}
