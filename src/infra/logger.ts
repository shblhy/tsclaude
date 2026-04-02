/**
 * 第1层：基础设施层 - Logger
 *
 * 核心职责：
 * - 分级日志记录
 * - 支持子 logger 和上下文
 */

export enum LogLevel {
  Debug = 0,
  Info = 1,
  Warn = 2,
  Error = 3,
  Silent = 4,
}

export interface LoggerOptions {
  level?: LogLevel;
  output?: (message: string) => void;
  context?: Record<string, any>;
}

export class Logger {
  private level: LogLevel;
  private output: (message: string) => void;
  private context: Record<string, any>;

  constructor(options: LoggerOptions = {}) {
    this.level = options.level ?? LogLevel.Info;
    this.output = options.output ?? ((msg) => console.log(msg));
    this.context = options.context ?? {};
  }

  debug(message: string, ...args: any[]): void {
    this.log(LogLevel.Debug, message, ...args);
  }

  info(message: string, ...args: any[]): void {
    this.log(LogLevel.Info, message, ...args);
  }

  warn(message: string, ...args: any[]): void {
    this.log(LogLevel.Warn, message, ...args);
  }

  error(message: string, ...args: any[]): void {
    this.log(LogLevel.Error, message, ...args);
  }

  child(context: Record<string, any>): Logger {
    return new Logger({
      level: this.level,
      output: this.output,
      context: { ...this.context, ...context },
    });
  }

  private log(level: LogLevel, message: string, ...args: any[]): void {
    if (level < this.level) return;

    const formatted = this.format(message, ...args);
    const levelName = LogLevel[level].toUpperCase();
    const contextStr = Object.keys(this.context).length > 0
      ? ` ${JSON.stringify(this.context)}`
      : '';

    this.output(`[${levelName}]${contextStr} ${formatted}`);
  }

  private format(message: string, ...args: any[]): string {
    let result = message;
    for (const arg of args) {
      result = result.replace('%s', String(arg));
    }
    return result;
  }
}
