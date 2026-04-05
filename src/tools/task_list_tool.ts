/**
 * 第4层：工具层 - TaskList 工具
 *
 * 对应 Claude Code 的 TaskListTool
 * 列出所有任务摘要，过滤掉已完成的 blockedBy 依赖
 */

import type { Tool, ToolResult } from './base.js';
import { TaskStore, getDefaultTasksDir } from '../services/task_store.js';

export class TaskListTool implements Tool {
  readonly name = 'TaskList';
  readonly description =
    'List all tasks with their status and dependencies. blockedBy only shows active (non-completed) dependencies.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {},
    required: [],
  };

  private readonly store: TaskStore;

  constructor(store?: TaskStore) {
    this.store = store ?? new TaskStore(getDefaultTasksDir());
  }

  async execute(_input: Record<string, never>): Promise<ToolResult> {
    const tasks = await this.store.list();

    if (tasks.length === 0) {
      return { content: 'No tasks found.' };
    }

    const lines = tasks.map(task => {
      const statusIcon = {
        pending: '○',
        in_progress: '◐',
        completed: '●',
      }[task.status] ?? '?';

      const owner = task.owner ? ` [${task.owner}]` : '';
      const blocked = task.blockedBy.length > 0
        ? ` (blocked by: ${task.blockedBy.join(', ')})`
        : '';

      return `${statusIcon} #${task.id} ${task.subject}${owner}${blocked}`;
    });

    return { content: lines.join('\n') };
  }
}
