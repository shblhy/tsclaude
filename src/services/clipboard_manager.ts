/**
 * 第3层：业务逻辑层 - 剪贴板操作管理器
 *
 * 对应 Claude Code 的 useCopyOnSelect.ts 和剪贴板集成逻辑。
 * 提供：
 * - 内部剪贴板存储（可选使用系统剪贴板）
 * - 复制历史记录（FIFO 滚动）
 * - ANSI 转义码清理
 *
 * useMockClipboard=true 时不调用系统 pbcopy/xclip，
 * 便于在 CI 环境和测试中运行。
 */
import { execSync } from 'node:child_process';

interface Options {
  /** 不调用系统剪贴板命令（测试用），默认 false */
  useMockClipboard?: boolean;
  /** 历史记录最大条数，默认 50 */
  maxHistorySize?: number;
}

/** 去除 ANSI 转义序列 */
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*[mGKHF]/g, '');
}

export class ClipboardManager {
  private readonly mock: boolean;
  private readonly maxHistory: number;
  private _history: string[] = [];
  private _copyCount = 0;

  constructor(options: Options = {}) {
    this.mock = options.useMockClipboard ?? false;
    this.maxHistory = options.maxHistorySize ?? 50;
  }

  /** 复制文本到剪贴板（并记录历史） */
  copy(text: string): void {
    this._store(text);
    if (!this.mock) {
      this._writeToSystem(text);
    }
  }

  /** 清理 ANSI 后复制 */
  copyFormatted(text: string): void {
    this.copy(this.formatForCopy(text));
  }

  /** 去除 ANSI 转义序列，返回纯文本 */
  formatForCopy(text: string): string {
    return stripAnsi(text);
  }

  /** 返回最后一次复制的文本 */
  getLastCopied(): string {
    return this._history[this._history.length - 1] ?? '';
  }

  /** 读取剪贴板（mock 模式返回内部存储） */
  paste(): string {
    if (this.mock) {
      return this.getLastCopied();
    }
    return this._readFromSystem();
  }

  /** 复制历史（按时间升序） */
  get history(): string[] {
    return [...this._history];
  }

  /** 总复制次数 */
  get copyCount(): number {
    return this._copyCount;
  }

  /** 清空历史 */
  clear(): void {
    this._history = [];
  }

  private _store(text: string): void {
    this._history.push(text);
    if (this._history.length > this.maxHistory) {
      this._history.shift();
    }
    this._copyCount++;
  }

  private _writeToSystem(text: string): void {
    try {
      if (process.platform === 'darwin') {
        execSync('pbcopy', { input: text, stdio: ['pipe', 'ignore', 'ignore'] });
      } else if (process.platform === 'linux') {
        execSync('xclip -selection clipboard', { input: text, stdio: ['pipe', 'ignore', 'ignore'] });
      }
    } catch {
      // 忽略系统剪贴板写入失败
    }
  }

  private _readFromSystem(): string {
    try {
      if (process.platform === 'darwin') {
        return execSync('pbpaste', { encoding: 'utf8' });
      } else if (process.platform === 'linux') {
        return execSync('xclip -selection clipboard -o', { encoding: 'utf8' });
      }
    } catch {
      // 忽略读取失败
    }
    return this.getLastCopied();
  }
}
