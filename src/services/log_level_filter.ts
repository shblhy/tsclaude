/**
 * LogLevelFilter - 日志级别过滤器
 *
 * 对应 Claude Code 中的日志分级输出功能。
 * 根据设定的最低级别阈值，过滤不符合级别的日志条目。
 */

export enum LogLevel {
  Trace = 0,
  Debug = 1,
  Info = 2,
  Warn = 3,
  Error = 4,
}

export interface LogEntry {
  level: LogLevel;
  message: string;
}

export class LogLevelFilter {
  private threshold: LogLevel;

  constructor(threshold: LogLevel) {
    this.threshold = threshold;
  }

  /** 判断给定级别的日志是否应该输出 */
  shouldLog(level: LogLevel): boolean {
    return level >= this.threshold;
  }

  /** 动态更新阈值 */
  setLevel(level: LogLevel): void {
    this.threshold = level;
  }

  /** 获取当前阈值 */
  getLevel(): LogLevel {
    return this.threshold;
  }

  /** 过滤日志条目数组，仅保留不低于阈值的条目 */
  filterEntries(entries: LogEntry[]): LogEntry[] {
    return entries.filter((e) => this.shouldLog(e.level));
  }
}
