export class Mutex {
  private locked = false;
  private waiting: (() => void)[] = [];

  async lock(): Promise<void> {
    if (!this.locked) {
      this.locked = true;
      return Promise.resolve();
    }
    return new Promise<void>(resolve => {
      this.waiting.push(resolve);
    });
  }

  unlock(): void {
    if (this.waiting.length > 0) {
      const resolve = this.waiting.shift()!;
      resolve();
    } else {
      this.locked = false;
    }
  }

  async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    await this.lock();
    try {
      return await fn();
    } finally {
      this.unlock();
    }
  }

  async tryLock(): Promise<boolean> {
    if (!this.locked) {
      this.locked = true;
      return true;
    }
    return false;
  }

  isLocked(): boolean {
    return this.locked;
  }
}
