/**
 * 第3层：服务层 - 防休眠
 *
 * 对应 Claude Code 的 services/preventSleep.ts
 *
 * 核心职责：
 * - 在 API 调用期间防止 macOS 系统休眠
 * - 使用 caffeinate 命令创建 power assertion
 * - 引用计数管理，支持多个并发操作
 * - 自动超时和进程清理
 */
import { type ChildProcess, spawn } from 'node:child_process';

const DEFAULT_TIMEOUT_SECONDS = 300; // 5 分钟

export interface PreventSleepOptions {
  timeoutSeconds?: number;
  dryRun?: boolean;
}

export interface SleepEvent {
  type: 'start' | 'stop' | 'force_stop' | 'spawn' | 'kill';
  timestamp: number;
  refCount: number;
}

export class PreventSleep {
  private refCount = 0;
  private caffeinateProcess: ChildProcess | null = null;
  private timeoutSeconds: number;
  private dryRun: boolean;
  private events: SleepEvent[] = [];

  constructor(options?: PreventSleepOptions) {
    this.timeoutSeconds = options?.timeoutSeconds ?? DEFAULT_TIMEOUT_SECONDS;
    this.dryRun = options?.dryRun ?? false;
  }

  /** 开始防休眠（增加引用计数） */
  start(): void {
    this.refCount++;
    this.recordEvent('start');

    if (this.refCount === 1) {
      this.spawnCaffeinate();
    }
  }

  /** 停止防休眠（减少引用计数） */
  stop(): void {
    if (this.refCount <= 0) return;

    this.refCount--;
    this.recordEvent('stop');

    if (this.refCount === 0) {
      this.killCaffeinate();
    }
  }

  /** 强制停止（忽略引用计数） */
  forceStop(): void {
    this.refCount = 0;
    this.recordEvent('force_stop');
    this.killCaffeinate();
  }

  /** 获取引用计数 */
  getRefCount(): number {
    return this.refCount;
  }

  /** 是否处于激活状态 */
  isActive(): boolean {
    return this.refCount > 0;
  }

  /** 获取 caffeinate 命令参数 */
  getCaffeinateArgs(): string[] {
    return ['-i', '-t', String(this.timeoutSeconds)];
  }

  /** 获取 caffeinate 进程 PID */
  getProcessPid(): number | null {
    return this.caffeinateProcess?.pid ?? null;
  }

  /** 获取事件历史 */
  getEvents(): SleepEvent[] {
    return [...this.events];
  }

  private recordEvent(type: SleepEvent['type']): void {
    this.events.push({
      type,
      timestamp: Date.now(),
      refCount: this.refCount,
    });
  }

  private spawnCaffeinate(): void {
    if (process.platform !== 'darwin' || this.dryRun) return;

    if (this.caffeinateProcess !== null) return;

    try {
      this.caffeinateProcess = spawn('caffeinate', this.getCaffeinateArgs(), {
        stdio: 'ignore',
      });

      this.caffeinateProcess.unref();

      const thisProc = this.caffeinateProcess;
      this.caffeinateProcess.on('error', () => {
        if (this.caffeinateProcess === thisProc) {
          this.caffeinateProcess = null;
        }
      });

      this.caffeinateProcess.on('exit', () => {
        if (this.caffeinateProcess === thisProc) {
          this.caffeinateProcess = null;
        }
      });

      this.recordEvent('spawn');
    } catch {
      this.caffeinateProcess = null;
    }
  }

  private killCaffeinate(): void {
    if (this.caffeinateProcess !== null) {
      const proc = this.caffeinateProcess;
      this.caffeinateProcess = null;
      try {
        proc.kill('SIGKILL');
        this.recordEvent('kill');
      } catch {
        // 进程可能已退出
      }
    }
  }
}
