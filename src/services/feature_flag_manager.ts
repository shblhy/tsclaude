/**
 * FeatureFlagManager - 特性标志（Feature Flag）管理器
 *
 * 支持：
 * - 布尔开关
 * - 按用户/分组的百分比灰度
 * - 运行时动态更新
 * - 默认值回退
 */

export type FlagValue = boolean | string | number;

export interface PercentageRule {
  type: "percentage";
  /** 0-100 百分比，用于灰度 */
  percentage: number;
}

export interface UserListRule {
  type: "userList";
  userIds: string[];
}

export type FlagRule = PercentageRule | UserListRule;

export interface FlagDefinition {
  key: string;
  defaultValue: FlagValue;
  rule?: FlagRule;
}

export class FeatureFlagManager {
  private flags = new Map<string, FlagDefinition>();

  /** 注册或更新特性标志 */
  define(flag: FlagDefinition): void {
    this.flags.set(flag.key, flag);
  }

  /** 批量注册 */
  defineAll(flags: FlagDefinition[]): void {
    for (const f of flags) this.define(f);
  }

  /** 评估布尔标志（可选用户 ID 用于灰度） */
  isEnabled(key: string, userId?: string): boolean {
    const flag = this.flags.get(key);
    if (!flag) return false;
    if (!flag.rule) return Boolean(flag.defaultValue);

    switch (flag.rule.type) {
      case "percentage": {
        if (userId === undefined) return Boolean(flag.defaultValue);
        const hash = this.hashUserId(userId);
        return (hash % 100) < flag.rule.percentage;
      }
      case "userList":
        if (userId === undefined) return Boolean(flag.defaultValue);
        return flag.rule.userIds.includes(userId);
    }
  }

  /** 获取标志值（用于非布尔标志） */
  getValue(key: string): FlagValue {
    return this.flags.get(key)?.defaultValue ?? false;
  }

  /** 临时覆盖标志值（用于测试） */
  override(key: string, value: FlagValue): void {
    const existing = this.flags.get(key);
    if (existing) {
      this.flags.set(key, { ...existing, defaultValue: value, rule: undefined });
    } else {
      this.flags.set(key, { key, defaultValue: value });
    }
  }

  /** 移除标志 */
  remove(key: string): void {
    this.flags.delete(key);
  }

  /** 已注册的标志键列表 */
  listFlags(): string[] {
    return Array.from(this.flags.keys());
  }

  private hashUserId(userId: string): number {
    let hash = 5381;
    for (let i = 0; i < userId.length; i++) {
      hash = ((hash << 5) + hash + userId.charCodeAt(i)) >>> 0;
    }
    return hash;
  }
}
