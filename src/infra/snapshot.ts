/**
 * 第1层：基础设施层 - Snapshot
 *
 * 核心职责：
 * - 快照管理
 * - 状态备份与恢复
 * - 版本控制
 */

type SnapshotEntry<T> = {
  id: string;
  data: T;
  timestamp: number;
};

export class Snapshot {
  private snapshots = new Map<string, SnapshotEntry<any>>();

  constructor(private maxSnapshots: number = 10) {}

  save<T>(data: T): string {
    const id = this.generateId();
    this.snapshots.set(id, {
      id,
      data: JSON.parse(JSON.stringify(data)),
      timestamp: Date.now(),
    });

    this.cleanup();
    return id;
  }

  restore<T>(id: string): T | null {
    const entry = this.snapshots.get(id);
    return entry ? JSON.parse(JSON.stringify(entry.data)) : null;
  }

  list(): Array<{ id: string; timestamp: number }> {
    return Array.from(this.snapshots.values())
      .map(e => ({ id: e.id, timestamp: e.timestamp }))
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  delete(id: string): void {
    this.snapshots.delete(id);
  }

  private cleanup(): void {
    if (this.snapshots.size <= this.maxSnapshots) return;

    const sorted = Array.from(this.snapshots.values())
      .sort((a, b) => b.timestamp - a.timestamp);

    for (let i = this.maxSnapshots; i < sorted.length; i++) {
      this.snapshots.delete(sorted[i].id);
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
