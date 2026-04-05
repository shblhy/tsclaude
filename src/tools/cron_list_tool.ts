/**
 * 第4层：工具层 - CronList 工具
 *
 * 对应 Claude Code 的 CronListTool
 * 列出所有已调度的 cron job（session-only 和 durable）
 */

import type { Tool, ToolResult } from './base.js';
import { CronStore } from '../services/cron_store.js';

export class CronListTool implements Tool {
  readonly name = 'CronList';
  readonly description =
    'List all cron jobs scheduled via CronCreate, both durable and session-only.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {},
    required: [],
  };

  private readonly store: CronStore;

  constructor(store?: CronStore) {
    this.store = store ?? new CronStore();
  }

  async execute(_input: Record<string, never>): Promise<ToolResult> {
    const jobs = this.store.list();

    if (jobs.length === 0) {
      return { content: 'No scheduled cron jobs.' };
    }

    const lines = jobs.map(job => {
      const type = job.recurring ? '↺' : '→';
      const durability = job.durable ? '[durable]' : '[session]';
      const next = job.nextFireAt.toLocaleString();
      return `${type} ${job.id}  ${job.cron}  ${durability}  next: ${next}\n    "${job.prompt}"`;
    });

    return { content: lines.join('\n\n') };
  }
}
