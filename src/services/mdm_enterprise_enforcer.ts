/**
 * 第3层：服务层 - MDM 企业策略执行器
 *
 * 对应 Claude Code 的 policySettings（企业 MDM）最高优先级配置
 * 强制执行企业安全策略：工具白名单/黑名单、禁用 bypassPermissions 模式等
 */

export interface MdmPermissions {
  allow?: string[];
  deny?: string[];
  defaultMode?: string;
}

export interface MdmPolicy {
  permissions?: MdmPermissions;
  disableBypassPermissionsMode?: boolean;
  allowManagedPermissionRulesOnly?: boolean;
}

export interface ConfigToValidate {
  allowedTools?: string[];
  mode?: string;
}

export class MdmEnterpriseEnforcer {
  private policy: MdmPolicy | null = null;

  get hasPolicy(): boolean {
    return this.policy !== null;
  }

  get allowManagedPermissionRulesOnly(): boolean {
    return this.policy?.allowManagedPermissionRulesOnly ?? false;
  }

  get defaultMode(): string | null {
    return this.policy?.permissions?.defaultMode ?? null;
  }

  loadPolicy(policy: MdmPolicy): void {
    this.policy = policy;
  }

  isToolAllowed(tool: string): boolean {
    if (!this.policy) return true;
    const { permissions } = this.policy;
    if (!permissions) return true;

    const { allow, deny } = permissions;

    // Deny check first (deny overrides allow)
    if (deny && deny.includes(tool)) return false;

    // If allowlist is specified, tool must be in it
    if (allow && allow.length > 0) {
      return allow.includes(tool);
    }

    return true;
  }

  isModeAllowed(mode: string): boolean {
    if (!this.policy) return true;
    if (mode === "bypassPermissions" && this.policy.disableBypassPermissionsMode) {
      return false;
    }
    return true;
  }

  validateConfig(config: ConfigToValidate): string[] {
    const violations: string[] = [];

    if (config.allowedTools) {
      for (const tool of config.allowedTools) {
        if (!this.isToolAllowed(tool)) {
          violations.push(`Tool '${tool}' is blocked by MDM policy`);
        }
      }
    }

    if (config.mode && !this.isModeAllowed(config.mode)) {
      violations.push(`Mode '${config.mode}' is blocked by MDM policy`);
    }

    return violations;
  }
}
