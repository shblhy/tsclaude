export class Debounce<T extends (...args: any[]) => void> {
  private timer?: NodeJS.Timeout;
  private lastCallTime = 0;

  constructor(
    private fn: T,
    private delay: number,
    private leading: boolean = false
  ) {}

  call(...args: Parameters<T>): void {
    const now = Date.now();

    if (this.leading && now - this.lastCallTime > this.delay) {
      this.fn(...args);
      this.lastCallTime = now;
    }

    if (this.timer) clearTimeout(this.timer);

    this.timer = setTimeout(() => {
      if (!this.leading) this.fn(...args);
      this.timer = undefined;
    }, this.delay);
  }

  cancel(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}
