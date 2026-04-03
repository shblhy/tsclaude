/**
 * SchemaDiffReporter - JSON Schema 差异报告器
 *
 * 比较两个 JSON Schema 对象（plain object），递归找出：
 * - added：新增的字段路径列表
 * - removed：删除的字段路径列表
 * - modified：修改的字段路径及前后值
 */

export interface ModifiedEntry {
  path: string;
  oldValue: unknown;
  newValue: unknown;
}

export interface SchemaDiff {
  added: string[];
  removed: string[];
  modified: ModifiedEntry[];
}

type SchemaObj = Record<string, unknown>;

export class SchemaDiffReporter {
  /**
   * 比较 oldSchema 和 newSchema，返回差异报告
   */
  diff(oldSchema: unknown, newSchema: unknown): SchemaDiff {
    const result: SchemaDiff = { added: [], removed: [], modified: [] };
    this.compare(oldSchema, newSchema, '', result);
    return result;
  }

  /** 是否有任何变化 */
  hasChanges(oldSchema: unknown, newSchema: unknown): boolean {
    const d = this.diff(oldSchema, newSchema);
    return d.added.length > 0 || d.removed.length > 0 || d.modified.length > 0;
  }

  /** 返回人类可读的差异摘要 */
  summary(oldSchema: unknown, newSchema: unknown): string {
    const d = this.diff(oldSchema, newSchema);
    if (d.added.length === 0 && d.removed.length === 0 && d.modified.length === 0) {
      return 'no changes';
    }
    const parts: string[] = [];
    if (d.added.length > 0) parts.push(`added: ${d.added.length}`);
    if (d.removed.length > 0) parts.push(`removed: ${d.removed.length}`);
    if (d.modified.length > 0) parts.push(`modified: ${d.modified.length}`);
    return parts.join(', ');
  }

  /** 递归对比两个值 */
  private compare(
    oldVal: unknown,
    newVal: unknown,
    path: string,
    result: SchemaDiff,
  ): void {
    if (this.isPlainObject(oldVal) && this.isPlainObject(newVal)) {
      const oldObj = oldVal as SchemaObj;
      const newObj = newVal as SchemaObj;
      const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
      for (const key of allKeys) {
        const childPath = path ? `${path}.${key}` : key;
        if (!(key in oldObj)) {
          result.added.push(childPath);
        } else if (!(key in newObj)) {
          result.removed.push(childPath);
        } else {
          this.compare(oldObj[key], newObj[key], childPath, result);
        }
      }
    } else if (oldVal !== newVal) {
      result.modified.push({ path, oldValue: oldVal, newValue: newVal });
    }
  }

  private isPlainObject(val: unknown): boolean {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
  }
}
