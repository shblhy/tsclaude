/**
 * 第3层：业务逻辑层 - TodoWrite 工具状态管理器
 *
 * 管理 TodoWrite 工具维护的 todo 列表：
 * - 支持增删改查、状态转换、整体替换
 * - 渲染为 Markdown 格式供上下文展示
 *
 * 对应 Claude Code 中 TodoWrite 工具和 todoStore.ts 的状态管理。
 */
import { randomUUID } from 'node:crypto';

export const enum TodoStatus {
  Pending = 'pending',
  InProgress = 'in-progress',
  Done = 'done',
}

export const enum TodoPriority {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

export interface TodoItem {
  id: string;
  content: string;
  priority: TodoPriority;
  status: TodoStatus;
}

type TodoInput = Pick<TodoItem, 'content' | 'priority'>;

const STATUS_CHECKBOX: Record<TodoStatus, string> = {
  [TodoStatus.Pending]: '[ ]',
  [TodoStatus.InProgress]: '[~]',
  [TodoStatus.Done]: '[x]',
};

export class TodoFileStateManager {
  private readonly items = new Map<string, TodoItem>();
  private readonly order: string[] = []; // insertion order

  /** 添加新 todo，返回带 id 的完整项 */
  add(input: TodoInput): TodoItem {
    const item: TodoItem = {
      id: randomUUID(),
      content: input.content,
      priority: input.priority,
      status: TodoStatus.Pending,
    };
    this.items.set(item.id, item);
    this.order.push(item.id);
    return { ...item };
  }

  /** 按插入顺序返回所有 todo */
  getAll(): TodoItem[] {
    return this.order
      .map((id) => this.items.get(id))
      .filter((item): item is TodoItem => item !== undefined)
      .map((item) => ({ ...item }));
  }

  /** 获取单个 todo */
  get(id: string): TodoItem | undefined {
    const item = this.items.get(id);
    return item ? { ...item } : undefined;
  }

  /** 更新 todo 状态，返回是否找到 */
  updateStatus(id: string, status: TodoStatus): boolean {
    const item = this.items.get(id);
    if (!item) return false;
    item.status = status;
    return true;
  }

  /** 删除 todo */
  remove(id: string): void {
    this.items.delete(id);
    const idx = this.order.indexOf(id);
    if (idx >= 0) this.order.splice(idx, 1);
  }

  /** 原子性替换整个列表 */
  replace(items: TodoItem[]): void {
    this.items.clear();
    this.order.length = 0;
    for (const item of items) {
      this.items.set(item.id, { ...item });
      this.order.push(item.id);
    }
  }

  /** 按状态筛选 */
  filterByStatus(status: TodoStatus): TodoItem[] {
    return this.getAll().filter((item) => item.status === status);
  }

  /** 渲染为 Markdown 格式 */
  toMarkdown(): string {
    const lines: string[] = ['## Todo List', ''];
    for (const item of this.getAll()) {
      const checkbox = STATUS_CHECKBOX[item.status];
      lines.push(`- ${checkbox} [${item.priority}] ${item.content}`);
    }
    return lines.join('\n');
  }

  /** pending 状态的 todo 数量 */
  get pendingCount(): number {
    return this.filterByStatus(TodoStatus.Pending).length;
  }

  /** done 状态的 todo 数量 */
  get doneCount(): number {
    return this.filterByStatus(TodoStatus.Done).length;
  }
}
