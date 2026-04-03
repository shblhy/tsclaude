/**
 * 第3层：业务逻辑层 - 任务管理器
 *
 * 对应 Claude Code 的 Task.ts
 *
 * 核心职责：
 * - 任务生命周期管理
 * - 任务状态跟踪
 * - 任务 ID 生成
 */

import { randomBytes } from 'crypto';

export type TaskType = 'shell' | 'agent' | 'workflow';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'killed';

export interface TaskState {
  id: string;
  type: TaskType;
  status: TaskStatus;
  description: string;
  startTime: number;
  endTime?: number;
}

const TASK_PREFIXES: Record<TaskType, string> = {
  shell: 's',
  agent: 'a',
  workflow: 'w',
};

export function generateTaskId(type: TaskType): string {
  const prefix = TASK_PREFIXES[type];
  const bytes = randomBytes(8);
  const id = Array.from(bytes)
    .map(b => b.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, 8);
  return `${prefix}_${id}`;
}

export function isTerminalStatus(status: TaskStatus): boolean {
  return status === 'completed' || status === 'failed' || status === 'killed';
}

export class TaskManager {
  private tasks = new Map<string, TaskState>();

  create(type: TaskType, description: string): string {
    const id = generateTaskId(type);
    this.tasks.set(id, {
      id,
      type,
      status: 'pending',
      description,
      startTime: Date.now(),
    });
    return id;
  }

  get(id: string): TaskState | undefined {
    return this.tasks.get(id);
  }

  updateStatus(id: string, status: TaskStatus): void {
    const task = this.tasks.get(id);
    if (!task) return;

    task.status = status;
    if (isTerminalStatus(status) && !task.endTime) {
      task.endTime = Date.now();
    }
  }

  listByStatus(status: TaskStatus): TaskState[] {
    return Array.from(this.tasks.values()).filter(t => t.status === status);
  }

  remove(id: string): boolean {
    return this.tasks.delete(id);
  }

  clear(): void {
    this.tasks.clear();
  }
}
