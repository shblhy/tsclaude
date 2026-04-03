export class Latch {
  private count: number;
  private waiting: (() => void)[] = [];

  constructor(count: number) {
    this.count = count;
  }

  countDown(): void {
    if (this.count > 0) {
      this.count--;
      if (this.count === 0) {
        for (const resolve of this.waiting) {
          resolve();
        }
        this.waiting = [];
      }
    }
  }

  async wait(): Promise<void> {
    if (this.count === 0) {
      return Promise.resolve();
    }
    return new Promise<void>(resolve => {
      this.waiting.push(resolve);
    });
  }

  getCount(): number {
    return this.count;
  }
}
