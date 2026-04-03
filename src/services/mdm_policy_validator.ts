/**
 * MdmPolicyValidator - MDM 企业策略验证器
 * 验证并应用企业级 MDM 策略（最高优先级），防止用户绕过安全限制
 * 对应 Claude Code 六层配置优先级中 policySettings（不可覆盖）层
 */

type PermissionMode = 'default' | 'acceptEdits' | 'plan' | 'bypassPermissions' | 'dontAsk' | 'auto';

const VALID_MODES: PermissionMode[] = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'dontAsk', 'auto'];

export interface MdmPolicy {
  allowedTools?: string[];
  deniedTools?: string[];
  defaultMode?: string;
  disableBypassPermissions?: boolean;
  allowManagedRulesOnly?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface OverrideReport {
  overridden: string[];
}

export class MdmPolicyValidator {
  /**
   * 验证 MDM 策略的合法性
   */
  validate(policy: MdmPolicy): ValidationResult {
    const errors: string[] = [];

    // 检查 mode 合法性
    if (policy.defaultMode !== undefined) {
      if (!VALID_MODES.includes(policy.defaultMode as PermissionMode)) {
        errors.push(`Invalid defaultMode: "${policy.defaultMode}". Must be one of: ${VALID_MODES.join(', ')}`);
      }

      // disableBypassPermissions 与 bypassPermissions mode 冲突
      if (policy.disableBypassPermissions && policy.defaultMode === 'bypassPermissions') {
        errors.push('defaultMode "bypassPermissions" is forbidden when disableBypassPermissions is true');
      }
    }

    // 检查 allowedTools 与 deniedTools 是否有交集
    const allowed = new Set(policy.allowedTools ?? []);
    const denied = new Set(policy.deniedTools ?? []);
    for (const tool of allowed) {
      if (denied.has(tool)) {
        errors.push(`Tool "${tool}" appears in both allowedTools and deniedTools`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * 将 MDM 策略强制叠加到用户设置上（policy 始终优先）
   */
  applyPolicy(policy: MdmPolicy, userSettings: Partial<MdmPolicy>): MdmPolicy {
    const merged: MdmPolicy = { ...userSettings };

    // defaultMode：policy 优先
    if (policy.defaultMode !== undefined) {
      merged.defaultMode = policy.defaultMode;
    }

    // deniedTools：合并（union）
    const policyDenied = policy.deniedTools ?? [];
    const userDenied = userSettings.deniedTools ?? [];
    merged.deniedTools = [...new Set([...policyDenied, ...userDenied])];

    // allowedTools：只保留 policy 允许的
    if (policy.allowedTools !== undefined) {
      merged.allowedTools = policy.allowedTools;
    }

    // 强制开关
    if (policy.disableBypassPermissions !== undefined) {
      merged.disableBypassPermissions = policy.disableBypassPermissions;
    }
    if (policy.allowManagedRulesOnly !== undefined) {
      merged.allowManagedRulesOnly = policy.allowManagedRulesOnly;
    }

    return merged;
  }

  /**
   * 报告哪些用户设置被 MDM 策略覆盖了
   */
  overrideReport(policy: MdmPolicy, userSettings: Partial<MdmPolicy>): OverrideReport {
    const overridden: string[] = [];
    const keys: (keyof MdmPolicy)[] = ['defaultMode', 'deniedTools', 'allowedTools', 'disableBypassPermissions', 'allowManagedRulesOnly'];

    for (const key of keys) {
      if (policy[key] !== undefined && userSettings[key] !== undefined) {
        overridden.push(key);
      }
    }

    return { overridden };
  }
}
