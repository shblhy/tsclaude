/**
 * ConfigDiffCalculator
 *
 * 对应 Claude Code 的 6 层配置合并系统中的差异计算工具。
 * 帮助用户理解两层配置之间的变化来源（添加/删除/修改）。
 */

export enum DiffType {
  Added = 'added',
  Removed = 'removed',
  Changed = 'changed',
}

export interface ConfigDiff {
  type: DiffType;
  key: string;
  oldValue?: unknown;
  newValue?: unknown;
}

export interface DiffSummary {
  added: number;
  removed: number;
  changed: number;
  total: number;
}

export class ConfigDiffCalculator {
  /**
   * 计算 oldConfig 到 newConfig 的差异
   * 支持嵌套对象（使用点符号路径表示）
   */
  diff(oldConfig: Record<string, unknown>, newConfig: Record<string, unknown>): ConfigDiff[] {
    const diffs: ConfigDiff[] = [];
    this.diffRecursive(oldConfig, newConfig, '', diffs);
    return diffs;
  }

  /** 是否存在差异 */
  hasDiff(oldConfig: Record<string, unknown>, newConfig: Record<string, unknown>): boolean {
    return this.diff(oldConfig, newConfig).length > 0;
  }

  /** 差异汇总 */
  summary(oldConfig: Record<string, unknown>, newConfig: Record<string, unknown>): DiffSummary {
    const diffs = this.diff(oldConfig, newConfig);
    return {
      added: diffs.filter((d) => d.type === DiffType.Added).length,
      removed: diffs.filter((d) => d.type === DiffType.Removed).length,
      changed: diffs.filter((d) => d.type === DiffType.Changed).length,
      total: diffs.length,
    };
  }

  private diffRecursive(
    oldObj: Record<string, unknown>,
    newObj: Record<string, unknown>,
    prefix: string,
    diffs: ConfigDiff[],
  ): void {
    const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);

    for (const key of allKeys) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      const oldVal = oldObj[key];
      const newVal = newObj[key];

      const inOld = key in oldObj;
      const inNew = key in newObj;

      if (!inOld) {
        diffs.push({ type: DiffType.Added, key: fullKey, newValue: newVal });
        continue;
      }
      if (!inNew) {
        diffs.push({ type: DiffType.Removed, key: fullKey, oldValue: oldVal });
        continue;
      }

      // Both present — check nested object vs scalar
      if (this.isPlainObject(oldVal) && this.isPlainObject(newVal)) {
        this.diffRecursive(
          oldVal as Record<string, unknown>,
          newVal as Record<string, unknown>,
          fullKey,
          diffs,
        );
      } else if (!this.deepEqual(oldVal, newVal)) {
        diffs.push({ type: DiffType.Changed, key: fullKey, oldValue: oldVal, newValue: newVal });
      }
    }
  }

  private isPlainObject(val: unknown): boolean {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
  }

  private deepEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (Array.isArray(a) && Array.isArray(b)) {
      return JSON.stringify(a) === JSON.stringify(b);
    }
    if (this.isPlainObject(a) && this.isPlainObject(b)) {
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  }
}
