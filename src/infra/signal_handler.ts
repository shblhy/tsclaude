/**
 * SignalHandler - 信号处理器
 * 管理进程信号（SIGTERM、SIGINT）的优雅退出
 */
type ShutdownHandler = () => void | Promise<void>;

export class SignalHandler {
  private handlers: ShutdownHandler[] = [];
  private shuttingDown = false;
  private registered = false;

  onShutdown(handler: ShutdownHandler): void {
    this.handlers.push(handler);
  }

  /** 仅用于测试 */
  simulateSignal(_signal: string): void {
    this.handleShutdown();
  }

  isShuttingDown(): boolean {
    return this.shuttingDown;
  }

  register(): void {
    if (this.registered) return;
    this.registered = true;
    process.on('SIGTERM', () => this.handleShutdown());
    process.on('SIGINT', () => this.handleShutdown());
  }

  private handleShutdown(): void {
    if (this.shuttingDown) return;
    this.shuttingDown = true;
    for (const handler of this.handlers) {
      try { handler(); } catch { /* ignore */ }
    }
  }
}
