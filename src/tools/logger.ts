/**
 * 第4层：工具层 - 日志工具
 *
 * 对应 Claude Code 的 src/tools/logger.ts
 *
 * 功能：
 * - 分级日志（DEBUG/INFO/WARN/ERROR）
 * - 可配置输出函数
 * - 时间戳和格式化
 * - 子 Logger 支持（带前缀）
 */

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
type OutputFn = (message: string) => void;

export class Logger {
  private level: LogLevel = 'DEBUG';
  private output: OutputFn = console.log;
  private prefix = '';

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  setOutput(fn: OutputFn): void {
    this.output = fn;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  private format(level: LogLevel, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    const prefix = this.prefix ? `[${this.prefix}] ` : '';
    const message = args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : arg)).join(' ');
    return `${timestamp} ${level} ${prefix}${message}`;
  }

  debug(...args: any[]): void {
    if (this.shouldLog('DEBUG')) this.output(this.format('DEBUG', ...args));
  }

  info(...args: any[]): void {
    if (this.shouldLog('INFO')) this.output(this.format('INFO', ...args));
  }

  warn(...args: any[]): void {
    if (this.shouldLog('WARN')) this.output(this.format('WARN', ...args));
  }

  error(...args: any[]): void {
    if (this.shouldLog('ERROR')) this.output(this.format('ERROR', ...args));
  }

  child(prefix: string): Logger {
    const child = new Logger();
    child.level = this.level;
    child.output = this.output;
    child.prefix = prefix;
    return child;
  }
}
