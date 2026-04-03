/**
 * MdmPolicyEnforcer
 *
 * 对应 Claude Code 的 policySettings 企业 MDM 机制：
 * 读取企业强制策略，配置优先级最高，不可被用户配置覆盖。
 *
 * 7 个企业强制开关：
 *   allowedTools                   - 工具白名单
 *   deniedTools                    - 工具黑名单
 *   defaultPermissionMode          - 强制权限模式
 *   disableBypassPermissionsMode   - 禁用 bypassPermissions 模式
 *   allowManagedPermissionRulesOnly - 仅允许托管权限规则
 *   disableNonEssentialTraffic     - 禁用非必要网络流量
 *   forceApprovalForAllBashCommands - 所有 Bash 命令必须手动审批
 */

export interface MdmPolicy {
  /** 允许使用的工具名列表（undefined = 不限制） */
  allowedTools: string[] | undefined;
  /** 禁止使用的工具名列表（优先级高于 allowedTools） */
  deniedTools: string[] | undefined;
  /** 强制使用的权限模式（null = 不强制） */
  defaultPermissionMode: string | undefined;
  /** true = 禁用 bypassPermissions 模式 */
  disableBypassPermissionsMode: boolean;
  /** true = 仅允许管理员配置的权限规则，用户规则无效 */
  allowManagedPermissionRulesOnly: boolean;
  /** true = 禁止工具发起非必要的网络请求 */
  disableNonEssentialTraffic: boolean;
  /** true = 所有 Bash 命令必须显式审批 */
  forceApprovalForAllBashCommands: boolean;
}

export class MdmPolicyEnforcer {
  private readonly policy: MdmPolicy;

  constructor(policy: MdmPolicy) {
    this.policy = { ...policy };
  }

  /**
   * 检查是否有任何企业策略处于激活状态。
   * 策略"激活"意味着有至少一个限制条件被设置。
   */
  isActive(): boolean {
    return (
      this.policy.allowedTools !== undefined ||
      this.policy.deniedTools !== undefined ||
      this.policy.defaultPermissionMode !== undefined ||
      this.policy.disableBypassPermissionsMode ||
      this.policy.allowManagedPermissionRulesOnly ||
      this.policy.disableNonEssentialTraffic ||
      this.policy.forceApprovalForAllBashCommands
    );
  }

  /**
   * 检查指定工具是否被企业策略允许。
   * 规则：deny 优先 > allowedTools 白名单 > 默认允许
   */
  isToolAllowed(toolName: string): boolean {
    // deny 优先级最高
    if (this.policy.deniedTools?.includes(toolName)) return false;
    // 存在白名单时，只允许白名单内的工具
    if (this.policy.allowedTools !== undefined) {
      return this.policy.allowedTools.includes(toolName);
    }
    return true;
  }

  /**
   * 检查是否允许使用 bypassPermissions 模式。
   * disableBypassPermissionsMode=true 时禁用。
   */
  isBypassPermissionsAllowed(): boolean {
    return !this.policy.disableBypassPermissionsMode;
  }

  /**
   * 返回企业强制的权限模式，无强制时返回 null。
   */
  effectivePermissionMode(): string | null {
    return this.policy.defaultPermissionMode ?? null;
  }

  /**
   * 检查是否要求对所有 Bash 命令进行手动审批。
   */
  requiresBashApproval(): boolean {
    return this.policy.forceApprovalForAllBashCommands;
  }

  /**
   * 返回当前激活的限制条目描述列表（用于日志/诊断）。
   */
  summary(): string[] {
    const items: string[] = [];
    if (this.policy.allowedTools !== undefined)
      items.push(`allowedTools: [${this.policy.allowedTools.join(', ')}]`);
    if (this.policy.deniedTools !== undefined)
      items.push(`deniedTools: [${this.policy.deniedTools.join(', ')}]`);
    if (this.policy.defaultPermissionMode !== undefined)
      items.push(`defaultPermissionMode: ${this.policy.defaultPermissionMode}`);
    if (this.policy.disableBypassPermissionsMode)
      items.push('disableBypassPermissionsMode: true');
    if (this.policy.allowManagedPermissionRulesOnly)
      items.push('allowManagedPermissionRulesOnly: true');
    if (this.policy.disableNonEssentialTraffic)
      items.push('disableNonEssentialTraffic: true');
    if (this.policy.forceApprovalForAllBashCommands)
      items.push('forceApprovalForAllBashCommands: true');
    return items;
  }
}
