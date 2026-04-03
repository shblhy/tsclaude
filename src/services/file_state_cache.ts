/**
 * 第5层：基础设施层 - 文件修改状态追踪缓存
 *
 * 对应 Claude Code 的 fileStateCache.ts
 * 跟踪文件是否被修改，用于 FileEdit/FileWrite 之后的状态同步
 */

export enum FileState {
  Unknown = 'unknown',
  Clean = 'clean',
  Modified = 'modified',
  Deleted = 'deleted',
}

interface FileEntry {
  state: FileState;
  size: number | null;
}

export class FileStateCache {
  private readonly _entries: Map<string, FileEntry> = new Map();

  getState(path: string): FileState {
    return this._entries.get(path)?.state ?? FileState.Unknown;
  }

  getSize(path: string): number | null {
    return this._entries.get(path)?.size ?? null;
  }

  markRead(path: string, size: number): void {
    this._entries.set(path, { state: FileState.Clean, size });
  }

  markModified(path: string): void {
    const entry = this._entries.get(path);
    if (entry) {
      entry.state = FileState.Modified;
    } else {
      this._entries.set(path, { state: FileState.Modified, size: null });
    }
  }

  markDeleted(path: string): void {
    const entry = this._entries.get(path);
    if (entry) {
      entry.state = FileState.Deleted;
    } else {
      this._entries.set(path, { state: FileState.Deleted, size: null });
    }
  }

  isClean(path: string): boolean {
    return this.getState(path) === FileState.Clean;
  }

  isModified(path: string): boolean {
    return this.getState(path) === FileState.Modified;
  }

  invalidate(path: string): void {
    this._entries.delete(path);
  }

  getModifiedPaths(): string[] {
    const result: string[] = [];
    for (const [path, entry] of this._entries) {
      if (entry.state === FileState.Modified) result.push(path);
    }
    return result;
  }

  clear(): void {
    this._entries.clear();
  }
}
