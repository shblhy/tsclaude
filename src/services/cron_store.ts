/**
 * 第3层：服务层 - Cron 调度存储与解析引擎
 *
 * 对应 Claude Code 的 src/utils/cron.ts + cronTasks.ts
 *
 * 功能：
 * - CronParser：解析 5 字段 cron 表达式，计算下次执行时间
 * - CronStore：管理 cron job 列表，支持内存（session）和文件（durable）两种存储
 *
 * 存储路径：~/.tsclaude/scheduled_tasks.json
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';

// ────────────────────────────────────────────
// 类型定义
// ────────────────────────────────────────────

export interface CronJob {
  id: string;
  cron: string;
  prompt: string;
  recurring: boolean;
  durable: boolean;
  createdAt: Date;
  lastFiredAt?: Date;
  nextFireAt: Date;
}

export interface CreateCronJobParams {
  cron: string;
  prompt: string;
  recurring?: boolean;   // 默认 true
  durable?: boolean;     // 默认 false（session-only）
}

export interface CronStoreOptions {
  tasksFilePath?: string;
}

// ────────────────────────────────────────────
// CronParser：5 字段 cron 表达式解析器
// ────────────────────────────────────────────

/**
 * 支持的格式：
 *   minute (0-59)  hour (0-23)  dom (1-31)  month (1-12)  dow (0-6, 0=Sun)
 *
 * 特殊语法：
 *   *      任意值
 *   *\/N   步长（如 *\/5 表示每5单位）
 *   N-M    范围
 *   N,M    列表
 */
export class CronParser {
  private readonly fields: Set<number>[];

  constructor(private readonly expression: string) {
    const parts = expression.trim().split(/\s+/);
    if (parts.length !== 5) {
      throw new Error(`Invalid cron expression: must have 5 fields, got ${parts.length}`);
    }

    const ranges = [
      { min: 0, max: 59 },  // minute
      { min: 0, max: 23 },  // hour
      { min: 1, max: 31 },  // dom
      { min: 1, max: 12 },  // month
      { min: 0, max: 6 },   // dow
    ];

    this.fields = parts.map((part, i) => this.parseField(part, ranges[i].min, ranges[i].max));
  }

  private parseField(field: string, min: number, max: number): Set<number> {
    const result = new Set<number>();

    if (field === '*') {
      for (let i = min; i <= max; i++) result.add(i);
      return result;
    }

    // 逗号分隔的多值
    for (const token of field.split(',')) {
      if (token.includes('/')) {
        // 步长：*/N 或 N-M/N
        const [range, step] = token.split('/');
        const stepN = parseInt(step, 10);
        if (isNaN(stepN) || stepN <= 0) {
          throw new Error(`Invalid cron expression: invalid step in "${token}"`);
        }

        let rangeMin = min, rangeMax = max;
        if (range !== '*') {
          const [a, b] = range.split('-').map(Number);
          rangeMin = isNaN(a) ? min : a;
          rangeMax = isNaN(b) ? a : b;
        }

        for (let i = rangeMin; i <= rangeMax; i += stepN) {
          result.add(i);
        }
      } else if (token.includes('-')) {
        // 范围：N-M
        const [a, b] = token.split('-').map(Number);
        for (let i = a; i <= b; i++) result.add(i);
      } else {
        // 单值
        const n = parseInt(token, 10);
        if (isNaN(n)) {
          throw new Error(`Invalid cron expression: invalid value "${token}"`);
        }
        result.add(n);
      }
    }

    return result;
  }

  /**
   * 计算给定时间点之后的下次触发时间（至少 1 分钟后）
   */
  nextAfter(from: Date): Date {
    // 从下一分钟开始检查
    const start = new Date(from);
    start.setSeconds(0, 0);
    start.setMinutes(start.getMinutes() + 1);

    // 最多向前搜索 2 年（防止死循环）
    const limit = new Date(start.getTime() + 2 * 365 * 24 * 60 * 60 * 1000);

    const d = new Date(start);

    while (d < limit) {
      // 月份：cron 是 1-12，Date 是 0-11
      if (!this.fields[3].has(d.getMonth() + 1)) {
        d.setMonth(d.getMonth() + 1, 1);
        d.setHours(0, 0, 0, 0);
        continue;
      }

      if (!this.fields[2].has(d.getDate())) {
        d.setDate(d.getDate() + 1);
        d.setHours(0, 0, 0, 0);
        continue;
      }

      // 星期几：cron 是 0-6
      if (!this.fields[4].has(d.getDay())) {
        d.setDate(d.getDate() + 1);
        d.setHours(0, 0, 0, 0);
        continue;
      }

      if (!this.fields[1].has(d.getHours())) {
        d.setHours(d.getHours() + 1, 0, 0, 0);
        continue;
      }

      if (!this.fields[0].has(d.getMinutes())) {
        d.setMinutes(d.getMinutes() + 1, 0, 0);
        continue;
      }

      return d;
    }

    throw new Error(`No valid next time found for cron expression: ${this.expression}`);
  }

  /** 生成人类可读的描述 */
  humanReadable(): string {
    const [min, hour, dom, month, dow] = this.expression.split(/\s+/);

    if (min === '*/5' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
      return 'Every 5 minutes';
    }
    if (min === '0' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
      return 'Every hour';
    }
    if (min === '0' && hour !== '*' && dom === '*' && month === '*' && dow === '*') {
      return `Daily at ${hour.padStart(2, '0')}:00`;
    }
    if (dom === '*' && month === '*' && dow === '1-5') {
      return `Weekdays at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
    }

    return `Cron: ${this.expression}`;
  }
}

// ────────────────────────────────────────────
// CronStore：cron job 存储管理
// ────────────────────────────────────────────

const DEFAULT_TASKS_FILE = path.join(os.homedir(), '.tsclaude', 'scheduled_tasks.json');

interface PersistedTask {
  id: string;
  cron: string;
  prompt: string;
  recurring: boolean;
  createdAt: string;
  lastFiredAt?: string;
  nextFireAt: string;
}

export class CronStore {
  private readonly jobs = new Map<string, CronJob>();
  private readonly tasksFilePath: string;

  constructor(options: CronStoreOptions = {}) {
    this.tasksFilePath = options.tasksFilePath ?? DEFAULT_TASKS_FILE;
    this._loadDurableJobs();
  }

  /** 创建新的 cron job */
  create(params: CreateCronJobParams): CronJob {
    const parser = new CronParser(params.cron);
    const now = new Date();
    const nextFireAt = parser.nextAfter(now);

    const job: CronJob = {
      id: crypto.randomBytes(4).toString('hex'),
      cron: params.cron,
      prompt: params.prompt,
      recurring: params.recurring ?? true,
      durable: params.durable ?? false,
      createdAt: now,
      nextFireAt,
    };

    this.jobs.set(job.id, job);

    if (job.durable) {
      this._saveDurableJobs();
    }

    return job;
  }

  /** 按 ID 获取 job */
  get(id: string): CronJob | undefined {
    return this.jobs.get(id);
  }

  /** 列出所有 job */
  list(): CronJob[] {
    return [...this.jobs.values()];
  }

  /** 删除 job，返回是否成功 */
  delete(id: string): boolean {
    const exists = this.jobs.has(id);
    if (!exists) return false;

    const job = this.jobs.get(id)!;
    this.jobs.delete(id);

    if (job.durable) {
      this._saveDurableJobs();
    }

    return true;
  }

  /** 记录 job 上次触发时间，并（如果是 recurring）重新计算下次触发时间 */
  markFired(id: string): void {
    const job = this.jobs.get(id);
    if (!job) return;

    job.lastFiredAt = new Date();

    if (job.recurring) {
      const parser = new CronParser(job.cron);
      job.nextFireAt = parser.nextAfter(new Date());
    } else {
      // 一次性任务：触发后删除
      this.delete(id);
      return;
    }

    if (job.durable) {
      this._saveDurableJobs();
    }
  }

  /** 清理资源（停止调度等） */
  destroy(): void {
    // 目前只是清理内存
    this.jobs.clear();
  }

  // ──────────────────────────────────────────
  // 私有：持久化
  // ──────────────────────────────────────────

  private _loadDurableJobs(): void {
    if (!fs.existsSync(this.tasksFilePath)) return;

    try {
      const raw = fs.readFileSync(this.tasksFilePath, 'utf8');
      const data = JSON.parse(raw) as { tasks: PersistedTask[] };

      for (const t of data.tasks ?? []) {
        const job: CronJob = {
          id: t.id,
          cron: t.cron,
          prompt: t.prompt,
          recurring: t.recurring,
          durable: true,
          createdAt: new Date(t.createdAt),
          lastFiredAt: t.lastFiredAt ? new Date(t.lastFiredAt) : undefined,
          nextFireAt: new Date(t.nextFireAt),
        };
        this.jobs.set(job.id, job);
      }
    } catch {
      // 文件损坏时忽略
    }
  }

  private _saveDurableJobs(): void {
    const durableJobs = [...this.jobs.values()].filter(j => j.durable);

    const data = {
      tasks: durableJobs.map(j => ({
        id: j.id,
        cron: j.cron,
        prompt: j.prompt,
        recurring: j.recurring,
        createdAt: j.createdAt.toISOString(),
        lastFiredAt: j.lastFiredAt?.toISOString(),
        nextFireAt: j.nextFireAt.toISOString(),
      } satisfies PersistedTask)),
    };

    const dir = path.dirname(this.tasksFilePath);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.tasksFilePath, JSON.stringify(data, null, 2), 'utf8');
  }
}
