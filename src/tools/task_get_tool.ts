/**
 * 第4层：工具层 - TaskGet 工具
 *
 * 对应 Claude Code 的 TaskGetTool
 * 获取单个任务的完整信息（含 description 和 blocks/blockedBy）
 */

import type { Tool, ToolResult } from './base.js';
import { TaskStore, getDefaultTasksDir } from '../services/task_store.js';

export interface TaskGetInput {
  taskId: string;
}

export class TaskGetTool implements Tool {
  readonly name = 'TaskGet';
  readonly description =
    'Get full details of a specific task by ID, including description, owner, and dependency relationships.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: 'The ID of the task to retrieve' },
    },
    required: ['taskId'],
  };

  private readonly store: TaskStore;

  constructor(store?: TaskStore) {
    this.store = store ?? new TaskStore(getDefaultTasksDir());
  }

  async execute(input: TaskGetInput): Promise<ToolResult> {
    const task = await this.store.get(input.taskId);

    if (!task) {
      return { content: `Task not found: ${input.taskId}` };
    }

    return {
      content: JSON.stringify(task, null, 2),
    };
  }
}
