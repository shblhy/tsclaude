/**
 * WorkspaceChangeMonitor - 工作区文件变更监控
 *
 * 跟踪 Claude 对工作区文件的修改，以及外部工具的变更
 * 对应 Claude Code 中 fileChangeDetector 和 fileStateCache 的集成逻辑
 */

export type ChangeOperation = 'write' | 'edit' | 'delete' | 'create';
export type ChangeSource = 'claude' | 'external' | string;

export interface ChangeRecord {
  path: string;
  operation: ChangeOperation;
  source: ChangeSource;
  timestamp: Date;
}

export interface ChangeSummary {
  filesChanged: number;
  totalChanges: number;
  operations: Record<string, number>;
  externalChanges: number;
}

export class WorkspaceChangeMonitor {
  private changes: ChangeRecord[] = [];

  recordChange(path: string, operation: ChangeOperation, source: ChangeSource): void {
    this.changes.push({ path, operation, source, timestamp: new Date() });
  }

  getChanges(): ChangeRecord[] {
    return [...this.changes];
  }

  getChangedFiles(): string[] {
    return [...new Set(this.changes.map(c => c.path))];
  }

  getExternalChanges(): ChangeRecord[] {
    return this.changes.filter(c => c.source === 'external');
  }

  getSummary(): ChangeSummary {
    const filesChanged = this.getChangedFiles().length;
    const operations: Record<string, number> = {};
    for (const c of this.changes) {
      operations[c.operation] = (operations[c.operation] ?? 0) + 1;
    }
    return {
      filesChanged,
      totalChanges: this.changes.length,
      operations,
      externalChanges: this.getExternalChanges().length,
    };
  }

  clear(): void {
    this.changes = [];
  }

  hasChanges(): boolean {
    return this.changes.length > 0;
  }
}
