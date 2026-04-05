/**
 * 第4层：工具层 - TaskCreate 工具
 *
 * 对应 Claude Code 的 TaskCreateTool
 * 用于创建可追踪的任务，支持多 Agent 协调
 */

import type { Tool, ToolResult } from './base.js';
import { TaskStore, getDefaultTasksDir } from '../services/task_store.js';

export interface TaskCreateInput {
  subject: string;
  description: string;
  activeForm?: string;
  metadata?: Record<string, unknown>;
}

export class TaskCreateTool implements Tool {
  readonly name = 'TaskCreate';
  readonly description =
    'Create a new task to track progress. Use for complex multi-step work or agent coordination. Returns task id and subject.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      subject: {
        type: 'string',
        description: 'Brief task title in imperative form (e.g., "Fix authentication bug")',
      },
      description: {
        type: 'string',
        description: 'Detailed description of what needs to be done',
      },
      activeForm: {
        type: 'string',
        description: 'Present continuous form shown when in_progress (e.g., "Fixing authentication bug")',
      },
      metadata: {
        type: 'object',
        description: 'Optional arbitrary metadata to attach to the task',
      },
    },
    required: ['subject', 'description'],
  };

  private readonly store: TaskStore;

  constructor(store?: TaskStore) {
    this.store = store ?? new TaskStore(getDefaultTasksDir());
  }

  async execute(input: TaskCreateInput): Promise<ToolResult> {
    const task = await this.store.create({
      subject: input.subject,
      description: input.description,
      activeForm: input.activeForm,
      metadata: input.metadata,
    });

    return {
      content: JSON.stringify({
        id: task.id,
        subject: task.subject,
        status: task.status,
        createdAt: task.createdAt,
      }, null, 2),
    };
  }
}
