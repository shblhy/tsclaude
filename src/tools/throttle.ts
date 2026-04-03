export class Throttle<T extends (...args: any[]) => void> {
  private lastCall = 0;
  private timer?: NodeJS.Timeout;

  constructor(
    private fn: T,
    private delay: number,
    private trailing: boolean = false
  ) {}

  call(...args: Parameters<T>): void {
    const now = Date.now();

    if (now - this.lastCall >= this.delay) {
      this.lastCall = now;
      this.fn(...args);
    } else if (this.trailing) {
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.lastCall = Date.now();
        this.fn(...args);
      }, this.delay - (now - this.lastCall));
    }
  }

  cancel(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}
