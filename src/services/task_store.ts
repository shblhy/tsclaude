/**
 * 第3层：服务层 - Task 存储引擎
 *
 * 对应 Claude Code 的 src/utils/tasks.ts
 * 负责任务的持久化、查询、状态管理和依赖关系维护
 *
 * 存储布局：
 *   {tasksDir}/
 *   ├── .highwatermark   # 已分配的最高 ID（防止 ID 重用）
 *   ├── 1.json           # 任务文件
 *   ├── 2.json
 *   └── ...
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { AsyncLock } from '../infra/async_lock.js';

// ────────────────────────────────────────────
// 类型定义
// ────────────────────────────────────────────

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  subject: string;
  description: string;
  activeForm?: string;
  owner?: string;
  status: TaskStatus;
  blocks: string[];       // 该任务阻止的其他任务 ID
  blockedBy: string[];    // 阻止该任务的其他任务 ID
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskParams {
  subject: string;
  description: string;
  activeForm?: string;
  owner?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateTaskParams {
  subject?: string;
  description?: string;
  activeForm?: string;
  owner?: string;
  status?: TaskStatus | 'deleted';
  addBlocks?: string[];
  addBlockedBy?: string[];
  metadata?: Record<string, unknown>;
}

// ────────────────────────────────────────────
// 默认任务目录
// ────────────────────────────────────────────

export function getDefaultTasksDir(sessionId?: string): string {
  const base = path.join(os.homedir(), '.tsclaude', 'tasks');
  return sessionId ? path.join(base, sessionId) : base;
}

// ────────────────────────────────────────────
// TaskStore 实现
// ────────────────────────────────────────────

export class TaskStore {
  private readonly tasksDir: string;
  private readonly lock: AsyncLock;

  constructor(tasksDir?: string) {
    this.tasksDir = tasksDir ?? getDefaultTasksDir();
    this.lock = new AsyncLock();
    fs.mkdirSync(this.tasksDir, { recursive: true });
  }

  // ──────────────────────────────────────────
  // 私有工具方法
  // ──────────────────────────────────────────

  private taskFilePath(id: string): string {
    return path.join(this.tasksDir, `${id}.json`);
  }

  private hwmFilePath(): string {
    return path.join(this.tasksDir, '.highwatermark');
  }

  private readHighWatermark(): number {
    const hwmPath = this.hwmFilePath();
    if (!fs.existsSync(hwmPath)) return 0;
    const raw = fs.readFileSync(hwmPath, 'utf8').trim();
    const n = parseInt(raw, 10);
    return isNaN(n) ? 0 : n;
  }

  private writeHighWatermark(n: number): void {
    fs.writeFileSync(this.hwmFilePath(), String(n), 'utf8');
  }

  private readTaskFile(id: string): Task | null {
    const filePath = this.taskFilePath(id);
    if (!fs.existsSync(filePath)) return null;
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Task;
    } catch {
      return null;
    }
  }

  private writeTaskFile(task: Task): void {
    fs.writeFileSync(this.taskFilePath(task.id), JSON.stringify(task, null, 2), 'utf8');
  }

  private deleteTaskFile(id: string): void {
    const filePath = this.taskFilePath(id);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  private listTaskIds(): string[] {
    return fs
      .readdirSync(this.tasksDir)
      .filter(f => /^\d+\.json$/.test(f))
      .map(f => f.replace('.json', ''))
      .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  }

  // ──────────────────────────────────────────
  // 公开 API
  // ──────────────────────────────────────────

  /** 创建新任务，返回带自增 ID 的任务对象 */
  async create(params: CreateTaskParams): Promise<Task> {
    return this.lock.acquire(async () => {
      const hwm = this.readHighWatermark();
      const newId = String(hwm + 1);
      this.writeHighWatermark(hwm + 1);

      const now = new Date().toISOString();
      const task: Task = {
        id: newId,
        subject: params.subject,
        description: params.description,
        activeForm: params.activeForm,
        owner: params.owner,
        status: 'pending',
        blocks: [],
        blockedBy: [],
        metadata: params.metadata,
        createdAt: now,
        updatedAt: now,
      };

      this.writeTaskFile(task);
      return task;
    });
  }

  /** 按 ID 获取任务（返回原始数据，blockedBy 不过滤） */
  async get(id: string): Promise<Task | null> {
    return this.readTaskFile(id);
  }

  /**
   * 列出所有任务的摘要
   * blockedBy 只包含尚未完成的依赖（过滤掉 completed 的）
   */
  async list(): Promise<Task[]> {
    const ids = this.listTaskIds();
    const tasks = ids.map(id => this.readTaskFile(id)).filter(Boolean) as Task[];

    // 过滤 blockedBy 中已完成的依赖
    const completedIds = new Set(tasks.filter(t => t.status === 'completed').map(t => t.id));
    return tasks.map(task => ({
      ...task,
      blockedBy: task.blockedBy.filter(dep => !completedIds.has(dep)),
    }));
  }

  /**
   * 更新任务
   * status: 'deleted' 会删除任务文件并清理依赖引用
   */
  async update(id: string, params: UpdateTaskParams): Promise<Task | null> {
    return this.lock.acquire(async () => {
      const task = this.readTaskFile(id);
      if (!task) return null;

      const now = new Date().toISOString();

      // 处理删除
      if (params.status === 'deleted') {
        // 清理其他任务中对该任务的引用
        await this._removeDependencyReferences(id);
        this.deleteTaskFile(id);
        return null;
      }

      // 普通字段更新
      if (params.subject !== undefined) task.subject = params.subject;
      if (params.description !== undefined) task.description = params.description;
      if (params.activeForm !== undefined) task.activeForm = params.activeForm;
      if (params.owner !== undefined) task.owner = params.owner;
      if (params.status !== undefined) task.status = params.status as TaskStatus;

      // metadata 合并（不替换）
      if (params.metadata !== undefined) {
        task.metadata = { ...(task.metadata ?? {}), ...params.metadata };
        // 删除值为 null 的 key
        for (const key of Object.keys(task.metadata)) {
          if ((task.metadata as Record<string, unknown>)[key] === null) {
            delete (task.metadata as Record<string, unknown>)[key];
          }
        }
      }

      // 处理 blocks 依赖关系：task blocks otherTask
      if (params.addBlocks) {
        for (const otherId of params.addBlocks) {
          if (!task.blocks.includes(otherId)) {
            task.blocks.push(otherId);
          }
          // 在 otherTask 上添加 blockedBy
          const other = this.readTaskFile(otherId);
          if (other && !other.blockedBy.includes(id)) {
            other.blockedBy.push(id);
            other.updatedAt = now;
            this.writeTaskFile(other);
          }
        }
      }

      // 处理 blockedBy 依赖关系：task is blocked by otherTask
      if (params.addBlockedBy) {
        for (const otherId of params.addBlockedBy) {
          if (!task.blockedBy.includes(otherId)) {
            task.blockedBy.push(otherId);
          }
          // 在 otherTask 上添加 blocks
          const other = this.readTaskFile(otherId);
          if (other && !other.blocks.includes(id)) {
            other.blocks.push(id);
            other.updatedAt = now;
            this.writeTaskFile(other);
          }
        }
      }

      task.updatedAt = now;
      this.writeTaskFile(task);
      return task;
    });
  }

  /** 内部：删除任务时，清理其他任务中对该 ID 的依赖引用 */
  private async _removeDependencyReferences(deletedId: string): Promise<void> {
    const ids = this.listTaskIds().filter(i => i !== deletedId);
    const now = new Date().toISOString();

    for (const id of ids) {
      const task = this.readTaskFile(id);
      if (!task) continue;

      let changed = false;
      if (task.blocks.includes(deletedId)) {
        task.blocks = task.blocks.filter(b => b !== deletedId);
        changed = true;
      }
      if (task.blockedBy.includes(deletedId)) {
        task.blockedBy = task.blockedBy.filter(b => b !== deletedId);
        changed = true;
      }

      if (changed) {
        task.updatedAt = now;
        this.writeTaskFile(task);
      }
    }
  }
}
