/**
 * 第4层：工具层 - TaskUpdate 工具
 *
 * 对应 Claude Code 的 TaskUpdateTool
 * 更新任务状态、所有者、依赖关系等
 */

import type { Tool, ToolResult } from './base.js';
import { TaskStore, getDefaultTasksDir } from '../services/task_store.js';

export interface TaskUpdateInput {
  taskId: string;
  subject?: string;
  description?: string;
  activeForm?: string;
  owner?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'deleted';
  addBlocks?: string[];
  addBlockedBy?: string[];
  metadata?: Record<string, unknown>;
}

export class TaskUpdateTool implements Tool {
  readonly name = 'TaskUpdate';
  readonly description =
    'Update a task: change status (pending/in_progress/completed/deleted), owner, subject, dependencies, or metadata.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: 'The ID of the task to update' },
      subject: { type: 'string', description: 'New task title' },
      description: { type: 'string', description: 'New task description' },
      activeForm: { type: 'string', description: 'Present continuous form for spinner' },
      owner: { type: 'string', description: 'Agent name or ID that owns this task' },
      status: {
        type: 'string',
        enum: ['pending', 'in_progress', 'completed', 'deleted'],
        description: 'New status. Use "deleted" to remove the task permanently.',
      },
      addBlocks: {
        type: 'array',
        items: { type: 'string' },
        description: 'Task IDs that this task blocks (cannot start until this one completes)',
      },
      addBlockedBy: {
        type: 'array',
        items: { type: 'string' },
        description: 'Task IDs that must complete before this one can start',
      },
      metadata: {
        type: 'object',
        description: 'Metadata keys to merge. Set a key to null to delete it.',
      },
    },
    required: ['taskId'],
  };

  private readonly store: TaskStore;

  constructor(store?: TaskStore) {
    this.store = store ?? new TaskStore(getDefaultTasksDir());
  }

  async execute(input: TaskUpdateInput): Promise<ToolResult> {
    // 先检查任务是否存在
    const existing = await this.store.get(input.taskId);
    if (!existing) {
      return {
        content: `Task not found: ${input.taskId}`,
        isError: true,
      };
    }

    await this.store.update(input.taskId, {
      subject: input.subject,
      description: input.description,
      activeForm: input.activeForm,
      owner: input.owner,
      status: input.status,
      addBlocks: input.addBlocks,
      addBlockedBy: input.addBlockedBy,
      metadata: input.metadata,
    });

    if (input.status === 'deleted') {
      return { content: `Task ${input.taskId} deleted.` };
    }

    const updated = await this.store.get(input.taskId);
    return {
      content: JSON.stringify({
        id: updated!.id,
        subject: updated!.subject,
        status: updated!.status,
        owner: updated!.owner,
        updatedAt: updated!.updatedAt,
      }, null, 2),
    };
  }
}
