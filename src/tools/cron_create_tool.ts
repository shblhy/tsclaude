/**
 * 第4层：工具层 - CronCreate 工具
 *
 * 对应 Claude Code 的 CronCreateTool
 * 调度一个 prompt 在指定 cron 时间执行
 */

import type { Tool, ToolResult } from './base.js';
import { CronParser, CronStore } from '../services/cron_store.js';

export interface CronCreateInput {
  cron: string;
  prompt: string;
  recurring?: boolean;
  durable?: boolean;
}

export class CronCreateTool implements Tool {
  readonly name = 'CronCreate';
  readonly description =
    'Schedule a prompt to be enqueued at a future time. Uses standard 5-field cron in local timezone: minute hour day-of-month month day-of-week.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      cron: {
        type: 'string',
        description: 'Standard 5-field cron expression in local time. E.g. "*/5 * * * *" (every 5 min), "0 9 * * 1-5" (weekdays 9am).',
      },
      prompt: {
        type: 'string',
        description: 'The prompt to enqueue at each fire time.',
      },
      recurring: {
        type: 'boolean',
        description: 'true (default) = fire on every cron match. false = fire once, then auto-delete.',
      },
      durable: {
        type: 'boolean',
        description: 'true = persist to disk and survive restarts. false (default) = session-only.',
      },
    },
    required: ['cron', 'prompt'],
  };

  private readonly store: CronStore;

  constructor(store?: CronStore) {
    this.store = store ?? new CronStore();
  }

  async execute(input: CronCreateInput): Promise<ToolResult> {
    // 验证 cron 表达式
    let parser: CronParser;
    try {
      parser = new CronParser(input.cron);
    } catch (err) {
      return {
        content: `Invalid cron expression "${input.cron}": ${(err as Error).message}`,
        isError: true,
      };
    }

    const job = this.store.create({
      cron: input.cron,
      prompt: input.prompt,
      recurring: input.recurring ?? true,
      durable: input.durable ?? false,
    });

    const schedule = parser.humanReadable();
    const type = job.recurring ? 'recurring' : 'one-shot';
    const persistence = job.durable ? 'durable (survives restart)' : 'session-only';

    return {
      content: JSON.stringify({
        id: job.id,
        schedule,
        type,
        persistence,
        nextFireAt: job.nextFireAt.toISOString(),
      }, null, 2),
    };
  }
}
