/**
 * 第3层：业务逻辑层 - Agent 任务队列管理器
 *
 * 管理 Agent 子任务的入队、出队和状态追踪：
 * - 支持并发上限控制（maxConcurrent）
 * - 任务状态机：Pending → Running → Done/Failed
 * - 供 AgentSwarmCoordinator 调度多个并行 Agent 任务
 */
import { randomUUID } from 'node:crypto';

export const enum TaskStatus {
  Pending = 'pending',
  Running = 'running',
  Done = 'done',
  Failed = 'failed',
}

export interface AgentTaskInput {
  prompt: string;
  agentType: string;
  metadata?: Record<string, unknown>;
}

export interface AgentTask extends AgentTaskInput {
  id: string;
  status: TaskStatus;
  enqueuedAt: number;
  startedAt?: number;
  finishedAt?: number;
  result?: string;
  error?: string;
}

interface AgentTaskQueueManagerOptions {
  maxConcurrent: number;
}

export class AgentTaskQueueManager {
  private readonly maxConcurrent: number;
  private readonly queue: string[] = []; // ordered ids of pending tasks
  private readonly tasks = new Map<string, AgentTask>();

  constructor(options: AgentTaskQueueManagerOptions) {
    this.maxConcurrent = options.maxConcurrent;
  }

  /** 将任务加入队列，返回 task id */
  enqueue(input: AgentTaskInput): string {
    const id = randomUUID();
    const task: AgentTask = {
      ...input,
      id,
      status: TaskStatus.Pending,
      enqueuedAt: Date.now(),
    };
    this.tasks.set(id, task);
    this.queue.push(id);
    return id;
  }

  /**
   * 取出队头 pending 任务并将其状态设为 Running，无任务返回 null。
   * 调用方可直接开始执行，执行完后调用 markDone/markFailed。
   */
  dequeue(): AgentTask | null {
    while (this.queue.length > 0) {
      const id = this.queue.shift()!;
      const task = this.tasks.get(id);
      if (task && task.status === TaskStatus.Pending) {
        task.status = TaskStatus.Running;
        task.startedAt = Date.now();
        return task;
      }
    }
    return null;
  }

  /** 显式标记任务为 Running（dequeue 已自动设置，此方法为补充 API） */
  markRunning(id: string): void {
    const task = this.tasks.get(id);
    if (task && task.status === TaskStatus.Pending) {
      task.status = TaskStatus.Running;
      task.startedAt = Date.now();
    }
  }

  /** 标记任务为 Done，附带结果文本 */
  markDone(id: string, result: string): void {
    const task = this.tasks.get(id);
    if (task) {
      task.status = TaskStatus.Done;
      task.result = result;
      task.finishedAt = Date.now();
    }
  }

  /** 标记任务为 Failed，附带错误消息 */
  markFailed(id: string, error: string): void {
    const task = this.tasks.get(id);
    if (task) {
      task.status = TaskStatus.Failed;
      task.error = error;
      task.finishedAt = Date.now();
    }
  }

  /** 获取任务状态 */
  getStatus(id: string): TaskStatus | null {
    return this.tasks.get(id)?.status ?? null;
  }

  /** 获取完整任务对象 */
  get(id: string): AgentTask | undefined {
    return this.tasks.get(id);
  }

  /** 当前正在运行的任务数 */
  get runningCount(): number {
    let count = 0;
    for (const task of this.tasks.values()) {
      if (task.status === TaskStatus.Running) count++;
    }
    return count;
  }

  /** 当前待处理的任务数 */
  get pendingCount(): number {
    let count = 0;
    for (const task of this.tasks.values()) {
      if (task.status === TaskStatus.Pending) count++;
    }
    return count;
  }

  /** 是否可以继续出队（未达到并发上限且有 pending 任务） */
  canDequeue(): boolean {
    return this.runningCount < this.maxConcurrent && this.pendingCount > 0;
  }
}
