/**
 * ConfigDiffer - 配置差异比较器
 *
 * 深度比较两个配置对象，返回结构化的差异报告，包含：
 * - added：新增字段
 * - removed：删除字段
 * - changed：修改字段
 */

export interface DiffEntry {
  path: string;
  oldValue?: unknown;
  newValue?: unknown;
}

export class ConfigDiff {
  constructor(
    public readonly added: DiffEntry[],
    public readonly removed: DiffEntry[],
    public readonly changed: DiffEntry[]
  ) {}

  /** 是否存在任何差异 */
  hasChanges(): boolean {
    return (
      this.added.length > 0 ||
      this.removed.length > 0 ||
      this.changed.length > 0
    );
  }

  /** 返回人类可读的变更摘要 */
  summary(): string {
    const parts: string[] = [];
    if (this.added.length > 0) {
      parts.push(`${this.added.length} added (${this.added.map((e) => e.path).join(", ")})`);
    }
    if (this.removed.length > 0) {
      parts.push(`${this.removed.length} removed (${this.removed.map((e) => e.path).join(", ")})`);
    }
    if (this.changed.length > 0) {
      parts.push(`${this.changed.length} changed (${this.changed.map((e) => e.path).join(", ")})`);
    }
    return parts.length > 0 ? parts.join("; ") : "No changes";
  }
}

export class ConfigDiffer {
  /**
   * 比较 oldConfig 和 newConfig，返回差异报告。
   * 支持深度嵌套对象（数组作为叶子节点整体比较）。
   */
  diff(
    oldConfig: Record<string, unknown>,
    newConfig: Record<string, unknown>
  ): ConfigDiff {
    const added: DiffEntry[] = [];
    const removed: DiffEntry[] = [];
    const changed: DiffEntry[] = [];

    this.compare(oldConfig, newConfig, "", added, removed, changed);

    return new ConfigDiff(added, removed, changed);
  }

  private compare(
    oldObj: Record<string, unknown>,
    newObj: Record<string, unknown>,
    prefix: string,
    added: DiffEntry[],
    removed: DiffEntry[],
    changed: DiffEntry[]
  ): void {
    const allKeys = new Set([
      ...Object.keys(oldObj),
      ...Object.keys(newObj),
    ]);

    for (const key of allKeys) {
      const path = prefix ? `${prefix}.${key}` : key;
      const oldVal = oldObj[key];
      const newVal = newObj[key];

      if (!(key in oldObj)) {
        added.push({ path, newValue: newVal });
      } else if (!(key in newObj)) {
        removed.push({ path, oldValue: oldVal });
      } else if (this.isPlainObject(oldVal) && this.isPlainObject(newVal)) {
        // 递归比较嵌套对象
        this.compare(
          oldVal as Record<string, unknown>,
          newVal as Record<string, unknown>,
          path,
          added,
          removed,
          changed
        );
      } else if (!this.deepEqual(oldVal, newVal)) {
        changed.push({ path, oldValue: oldVal, newValue: newVal });
      }
    }
  }

  private isPlainObject(val: unknown): boolean {
    return (
      val !== null &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      Object.getPrototypeOf(val) === Object.prototype
    );
  }

  private deepEqual(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
  }
}
