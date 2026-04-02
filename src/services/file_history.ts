/**
 * 第3层：服务层 - 文件历史追踪与恢复
 *
 * 对应 Claude Code 的 fileHistory.ts
 *
 * 核心职责：
 * - 在 Edit/Write 工具修改文件前自动备份原始内容
 * - 支持按回合（turn）恢复文件到之前的状态
 * - 追踪新建文件，恢复时自动删除
 * - 限制快照数量避免磁盘膨胀
 */
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface FileBackup {
  /** 备份文件名（null 表示文件原本不存在） */
  backupFileName: string | null;
  /** 版本号 */
  version: number;
  /** 备份时间 */
  backupTime: Date;
}

export interface FileSnapshot {
  /** 关联的回合 ID */
  turnId: string;
  /** 文件路径 → 备份信息 */
  fileBackups: Record<string, FileBackup>;
  /** 快照创建时间 */
  timestamp: Date;
}

export interface DiffStats {
  filesChanged: string[];
  insertions: number;
  deletions: number;
}

export interface FileHistoryOptions {
  maxSnapshots?: number;
}

const DEFAULT_MAX_SNAPSHOTS = 100;

export class FileHistory {
  private backupDir: string;
  private snapshots: FileSnapshot[] = [];
  private trackedFiles = new Set<string>();
  /** 当前回合中已备份的文件（避免同一回合重复备份） */
  private currentTurnBackups = new Map<string, FileBackup>();
  private currentTurnId: string | null = null;
  private maxSnapshots: number;

  constructor(projectDir: string, options?: FileHistoryOptions) {
    this.backupDir = path.join(projectDir, '.tsclaude', 'file-history');
    this.maxSnapshots = options?.maxSnapshots ?? DEFAULT_MAX_SNAPSHOTS;
  }

  /**
   * 在文件被编辑前调用，备份文件当前内容。
   * 同一回合内对同一文件只备份一次（保留最初版本）。
   */
  trackBeforeEdit(filePath: string, turnId: string): void {
    const absPath = path.resolve(filePath);
    this.trackedFiles.add(absPath);

    // 新回合：清除当前回合缓存
    if (this.currentTurnId !== turnId) {
      this.currentTurnId = turnId;
      this.currentTurnBackups.clear();
    }

    // 同一回合已备份过则跳过
    if (this.currentTurnBackups.has(absPath)) {
      return;
    }

    const backup = this.createBackup(absPath);
    this.currentTurnBackups.set(absPath, backup);
  }

  /**
   * 创建快照：记录当前回合所有被追踪文件的备份状态
   */
  makeSnapshot(turnId: string): void {
    const fileBackups: Record<string, FileBackup> = {};

    // 收集当前回合的备份
    for (const [filePath, backup] of this.currentTurnBackups) {
      fileBackups[filePath] = backup;
    }

    // 继承前一个快照中未在本回合修改的文件备份
    const prevSnapshot = this.snapshots.at(-1);
    if (prevSnapshot) {
      for (const [filePath, backup] of Object.entries(prevSnapshot.fileBackups)) {
        if (!(filePath in fileBackups)) {
          fileBackups[filePath] = backup;
        }
      }
    }

    const snapshot: FileSnapshot = {
      turnId,
      fileBackups,
      timestamp: new Date(),
    };

    this.snapshots.push(snapshot);

    // 淘汰旧快照
    if (this.snapshots.length > this.maxSnapshots) {
      this.snapshots = this.snapshots.slice(-this.maxSnapshots);
    }
  }

  /**
   * 恢复到指定快照的文件状态
   * 返回被恢复的文件路径列表
   */
  restoreToSnapshot(turnId: string): string[] {
    const snapshot = this.snapshots.findLast(s => s.turnId === turnId);
    if (!snapshot) return [];

    const restored: string[] = [];

    for (const [filePath, backup] of Object.entries(snapshot.fileBackups)) {
      try {
        if (backup.backupFileName === null) {
          // 文件原本不存在 → 删除
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            restored.push(filePath);
          }
        } else {
          // 从备份恢复
          const backupPath = path.join(this.backupDir, backup.backupFileName);
          if (fs.existsSync(backupPath)) {
            const currentContent = fs.existsSync(filePath)
              ? fs.readFileSync(filePath, 'utf-8')
              : null;
            const backupContent = fs.readFileSync(backupPath, 'utf-8');

            if (currentContent !== backupContent) {
              fs.mkdirSync(path.dirname(filePath), { recursive: true });
              fs.writeFileSync(filePath, backupContent);
              restored.push(filePath);
            }
          }
        }
      } catch {
        // 恢复单个文件失败不影响其他文件
      }
    }

    return restored;
  }

  /** 检查是否可以恢复到指定快照 */
  canRestore(turnId: string): boolean {
    return this.snapshots.some(s => s.turnId === turnId);
  }

  /** 获取指定快照的 diff 统计 */
  getDiffStats(turnId: string): DiffStats | null {
    const snapshot = this.snapshots.findLast(s => s.turnId === turnId);
    if (!snapshot) return null;

    const filesChanged: string[] = [];
    let insertions = 0;
    let deletions = 0;

    for (const [filePath, backup] of Object.entries(snapshot.fileBackups)) {
      try {
        const currentContent = fs.existsSync(filePath)
          ? fs.readFileSync(filePath, 'utf-8')
          : null;

        let backupContent: string | null = null;
        if (backup.backupFileName !== null) {
          const backupPath = path.join(this.backupDir, backup.backupFileName);
          if (fs.existsSync(backupPath)) {
            backupContent = fs.readFileSync(backupPath, 'utf-8');
          }
        }

        if (currentContent !== backupContent) {
          filesChanged.push(filePath);

          // 简单行数统计
          const currentLines = (currentContent ?? '').split('\n');
          const backupLines = (backupContent ?? '').split('\n');
          insertions += Math.max(0, currentLines.length - backupLines.length);
          deletions += Math.max(0, backupLines.length - currentLines.length);
        }
      } catch {
        // 统计失败跳过
      }
    }

    return { filesChanged, insertions, deletions };
  }

  /** 获取指定快照中被修改的文件列表 */
  getChangedFiles(turnId: string): string[] {
    const stats = this.getDiffStats(turnId);
    return stats?.filesChanged ?? [];
  }

  /** 获取所有快照 */
  getSnapshots(): FileSnapshot[] {
    return [...this.snapshots];
  }

  /** 获取所有被追踪的文件 */
  getTrackedFiles(): string[] {
    return [...this.trackedFiles];
  }

  /** 清除所有历史记录 */
  clear(): void {
    this.snapshots = [];
    this.trackedFiles.clear();
    this.currentTurnBackups.clear();
    this.currentTurnId = null;
  }

  // ── 内部方法 ──

  /** 创建文件备份 */
  private createBackup(filePath: string): FileBackup {
    if (!fs.existsSync(filePath)) {
      // 文件不存在：标记为新建（恢复时删除）
      return {
        backupFileName: null,
        version: 1,
        backupTime: new Date(),
      };
    }

    const version = this.getNextVersion(filePath);
    const backupFileName = this.getBackupFileName(filePath, version);
    const backupPath = path.join(this.backupDir, backupFileName);

    // 确保备份目录存在
    fs.mkdirSync(this.backupDir, { recursive: true });

    // 复制文件
    fs.copyFileSync(filePath, backupPath);

    return {
      backupFileName,
      version,
      backupTime: new Date(),
    };
  }

  /** 生成备份文件名：hash(filePath)@vN */
  private getBackupFileName(filePath: string, version: number): string {
    const hash = createHash('sha256')
      .update(filePath)
      .digest('hex')
      .slice(0, 16);
    return `${hash}@v${version}`;
  }

  /** 获取文件的下一个版本号 */
  private getNextVersion(filePath: string): number {
    let maxVersion = 0;
    for (const snapshot of this.snapshots) {
      const backup = snapshot.fileBackups[filePath];
      if (backup && backup.version > maxVersion) {
        maxVersion = backup.version;
      }
    }
    // 检查当前回合
    const current = this.currentTurnBackups.get(filePath);
    if (current && current.version > maxVersion) {
      maxVersion = current.version;
    }
    return maxVersion + 1;
  }
}
