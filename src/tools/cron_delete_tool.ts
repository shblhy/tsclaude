/**
 * 第4层：工具层 - CronDelete 工具
 *
 * 对应 Claude Code 的 CronDeleteTool
 * 取消一个已调度的 cron job
 */

import type { Tool, ToolResult } from './base.js';
import { CronStore } from '../services/cron_store.js';

export interface CronDeleteInput {
  id: string;
}

export class CronDeleteTool implements Tool {
  readonly name = 'CronDelete';
  readonly description =
    'Cancel a cron job previously scheduled with CronCreate. Removes it from the scheduler.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      id: { type: 'string', description: 'Job ID returned by CronCreate.' },
    },
    required: ['id'],
  };

  private readonly store: CronStore;

  constructor(store?: CronStore) {
    this.store = store ?? new CronStore();
  }

  async execute(input: CronDeleteInput): Promise<ToolResult> {
    const deleted = this.store.delete(input.id);

    if (!deleted) {
      return { content: `No cron job found with id: ${input.id}` };
    }

    return { content: `Cron job ${input.id} cancelled.` };
  }
}
