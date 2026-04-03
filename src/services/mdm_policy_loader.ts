/**
 * MDMPolicyLoader - 企业 MDM 策略加载器
 *
 * 对应 Claude Code 安全系统的第一层：全局配置层
 * 企业 MDM（Mobile Device Management）策略拥有最高优先级，不可被用户覆盖。
 *
 * 功能：
 * 1. 加载企业 MDM 策略（权限规则、默认模式、企业开关）
 * 2. 提供策略是否强制执行的判断
 * 3. 与用户/项目设置合并（MDM 规则始终优先）
 *
 * 对应 Claude Code 配置优先级第一层 policySettings
 */

/** 权限默认模式 */
export type PermissionDefaultMode =
  | 'default'
  | 'acceptEdits'
  | 'plan'
  | 'bypassPermissions'
  | 'dontAsk'
  | 'auto';

/** MDM 权限配置 */
export interface MDMPermissions {
  /** 允许的工具/命令模式列表 */
  allow: string[];
  /** 拒绝的工具/命令模式列表 */
  deny: string[];
  /** 默认权限模式 */
  defaultMode: PermissionDefaultMode;
}

/** MDM 企业策略 */
export interface MDMPolicy {
  /** 权限配置 */
  permissions: MDMPermissions;
  /** 禁止使用 bypassPermissions 模式 */
  disableBypassPermissionsMode?: boolean;
  /** 仅允许 MDM 管理的权限规则，忽略用户自定义规则 */
  allowManagedPermissionRulesOnly?: boolean;
  /** 禁止所有网络访问 */
  disableAllNetworkAccess?: boolean;
  /** 禁用遥测 */
  disableTelemetry?: boolean;
  /** 强制使用特定模型 */
  forcedModel?: string;
  /** 禁止安装插件 */
  disablePlugins?: boolean;
}

/**
 * MDMPolicyLoader
 *
 * 企业 MDM 策略加载与查询，是六层配置优先级中的最高层。
 */
export class MDMPolicyLoader {
  private policy: MDMPolicy | null = null;

  /** 设置 MDM 策略（通常由企业 IT 管理员通过系统配置推送） */
  setPolicy(policy: MDMPolicy): void {
    this.policy = policy;
  }

  /** 加载当前策略 */
  loadPolicy(): MDMPolicy | null {
    return this.policy;
  }

  /** 清除策略 */
  clearPolicy(): void {
    this.policy = null;
  }

  /** MDM 策略是否处于强制执行状态 */
  isEnforced(): boolean {
    return this.policy !== null;
  }

  /** 获取权限配置 */
  getPermissions(): MDMPermissions | null {
    return this.policy?.permissions ?? null;
  }

  /** 是否禁用 bypassPermissions 模式 */
  disableBypassPermissionsMode(): boolean {
    return this.policy?.disableBypassPermissionsMode ?? false;
  }

  /** 是否仅允许 MDM 管理的权限规则 */
  allowManagedPermissionRulesOnly(): boolean {
    return this.policy?.allowManagedPermissionRulesOnly ?? false;
  }

  /** 是否禁止所有网络访问 */
  disableAllNetworkAccess(): boolean {
    return this.policy?.disableAllNetworkAccess ?? false;
  }

  /** 是否禁用遥测 */
  disableTelemetry(): boolean {
    return this.policy?.disableTelemetry ?? false;
  }

  /** 是否禁止安装插件 */
  disablePlugins(): boolean {
    return this.policy?.disablePlugins ?? false;
  }

  /**
   * 将 MDM 策略与用户/项目设置合并
   * MDM 策略始终具有最高优先级
   *
   * @param settings 用户/项目设置对象
   * @returns 合并后的设置（MDM 覆盖用户设置）
   */
  mergeWithSettings(settings: Record<string, unknown>): Record<string, unknown> {
    if (!this.policy) {
      return settings;
    }

    const merged = { ...settings };
    const perms = this.policy.permissions;

    // MDM 默认模式覆盖用户设置
    if (perms.defaultMode) {
      merged['defaultMode'] = perms.defaultMode;
    }

    // 合并 deny 规则：MDM deny + 用户 deny（去重）
    if (perms.deny.length > 0) {
      const existingDeny = Array.isArray(settings['deny'])
        ? (settings['deny'] as string[])
        : [];
      const combined = [...new Set([...perms.deny, ...existingDeny])];
      merged['deny'] = combined;
    }

    // 合并 allow 规则（MDM allow 是白名单基础）
    if (perms.allow.length > 0) {
      const existingAllow = Array.isArray(settings['allow'])
        ? (settings['allow'] as string[])
        : [];
      // 如果 allowManagedPermissionRulesOnly，仅使用 MDM allow 列表
      if (this.policy.allowManagedPermissionRulesOnly) {
        merged['allow'] = [...perms.allow];
      } else {
        merged['allow'] = [...new Set([...perms.allow, ...existingAllow])];
      }
    }

    // 企业开关覆盖
    if (this.policy.disableBypassPermissionsMode) {
      merged['disableBypassPermissionsMode'] = true;
    }
    if (this.policy.disableAllNetworkAccess) {
      merged['disableAllNetworkAccess'] = true;
    }
    if (this.policy.forcedModel) {
      merged['model'] = this.policy.forcedModel;
    }

    return merged;
  }
}
