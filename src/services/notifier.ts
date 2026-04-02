/**
 * 第3层：服务层 - 桌面通知
 *
 * 对应 Claude Code 的 services/notifier.ts
 *
 * 核心职责：
 * - 当长时间操作完成时发送桌面通知
 * - 支持多种通知方式：osascript (macOS)、iTerm2、terminal bell
 * - 自动检测终端类型选择最佳通知方式
 */

export type NotifyMethod = 'auto' | 'osascript' | 'iterm2' | 'bell' | 'disabled';

export interface NotifierOptions {
  thresholdMs?: number;
  method?: NotifyMethod;
  enabled?: boolean;
}

export interface NotificationRecord {
  message: string;
  duration: number;
  timestamp: number;
}

/** 检测当前终端类型 */
export function detectTerminal(): string {
  const termProgram = process.env['TERM_PROGRAM'] || '';
  if (termProgram === 'iTerm.app') return 'iterm2';
  if (termProgram === 'Apple_Terminal') return 'apple_terminal';
  if (termProgram === 'kitty') return 'kitty';
  if (termProgram === 'ghostty') return 'ghostty';
  if (process.env['KITTY_WINDOW_ID']) return 'kitty';
  if (process.env['GHOSTTY_RESOURCES_DIR']) return 'ghostty';
  return termProgram || 'unknown';
}

/** 格式化通知消息 */
export function formatNotificationMessage(message: string, durationMs: number): string {
  const seconds = durationMs / 1000;
  let timeStr: string;
  if (seconds < 60) {
    timeStr = `${seconds.toFixed(1)}s`;
  } else {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    timeStr = `${minutes}m ${secs}s`;
  }
  return `${message} (${timeStr})`;
}

export class Notifier {
  private thresholdMs: number;
  private method: NotifyMethod;
  private enabled: boolean;
  private history: NotificationRecord[] = [];

  constructor(options?: NotifierOptions) {
    this.thresholdMs = options?.thresholdMs ?? 30000;
    this.method = options?.method ?? 'auto';
    this.enabled = options?.enabled ?? true;
  }

  getThreshold(): number {
    return this.thresholdMs;
  }

  setThreshold(ms: number): void {
    this.thresholdMs = ms;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  getMethod(): NotifyMethod {
    return this.method;
  }

  setMethod(method: NotifyMethod): void {
    this.method = method;
  }

  /** 判断是否应该发送通知 */
  shouldNotify(durationMs: number): boolean {
    if (!this.enabled) return false;
    if (this.method === 'disabled') return false;
    return durationMs >= this.thresholdMs;
  }

  /** 获取 osascript 通知命令 */
  getNotifyCommand(message: string, title: string): string[] {
    if (process.platform === 'darwin') {
      return [
        'osascript',
        '-e',
        `display notification "${message}" with title "${title}"`,
      ];
    }
    // Linux: notify-send
    return ['notify-send', title, message];
  }

  /** 获取 terminal bell 序列 */
  getBellSequence(): string {
    return '\x07';
  }

  /** 获取 iTerm2 通知 escape 序列 */
  getITerm2Sequence(message: string): string {
    return `\x1b]9;${message}\x07`;
  }

  /** 发送通知（实际执行） */
  async notify(message: string, durationMs: number): Promise<void> {
    if (!this.shouldNotify(durationMs)) return;

    const formattedMsg = formatNotificationMessage(message, durationMs);
    const resolvedMethod = this.resolveMethod();

    try {
      switch (resolvedMethod) {
        case 'osascript': {
          const cmd = this.getNotifyCommand(formattedMsg, 'tsclaude');
          const { execFile } = await import('node:child_process');
          execFile(cmd[0], cmd.slice(1), { timeout: 5000 }, () => {});
          break;
        }
        case 'iterm2': {
          process.stdout.write(this.getITerm2Sequence(formattedMsg));
          break;
        }
        case 'bell': {
          process.stdout.write(this.getBellSequence());
          break;
        }
      }
    } catch {
      // 通知失败不应影响主流程
    }

    this.recordNotification(message, durationMs);
  }

  /** 解析实际使用的通知方式 */
  private resolveMethod(): NotifyMethod {
    if (this.method !== 'auto') return this.method;

    const terminal = detectTerminal();
    if (terminal === 'iterm2') return 'iterm2';
    if (process.platform === 'darwin') return 'osascript';
    return 'bell';
  }

  /** 记录通知历史 */
  recordNotification(message: string, duration: number): void {
    this.history.push({
      message,
      duration,
      timestamp: Date.now(),
    });
  }

  /** 获取通知历史 */
  getHistory(): NotificationRecord[] {
    return [...this.history];
  }

  /** 清空通知历史 */
  clearHistory(): void {
    this.history = [];
  }
}
