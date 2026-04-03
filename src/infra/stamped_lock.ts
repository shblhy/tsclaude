/**
 * 第1层：基础设施层 - StampedLock
 *
 * 核心职责：
 * - 带版本戳的读写锁，支持乐观读
 * - 乐观读不阻塞写操作，通过版本验证检测冲突
 * - 支持锁升级（读锁转写锁）
 */

export class StampedLock {
  private stamp = 1;
  private readers = 0;
  private writer = false;
  private waitingReaders: Array<(stamp: number) => void> = [];
  private waitingWriters: Array<(stamp: number) => void> = [];

  async readLock(): Promise<number> {
    if (!this.writer) {
      this.readers++;
      return this.stamp;
    }

    return new Promise<number>(resolve => {
      this.waitingReaders.push(resolve);
    });
  }

  unlockRead(stamp: number): void {
    this.readers--;
    if (this.readers === 0 && this.waitingWriters.length > 0) {
      const resolve = this.waitingWriters.shift()!;
      this.writer = true;
      this.stamp++;
      resolve(this.stamp);
    }
  }

  async writeLock(): Promise<number> {
    if (!this.writer && this.readers === 0) {
      this.writer = true;
      this.stamp++;
      return this.stamp;
    }

    return new Promise<number>(resolve => {
      this.waitingWriters.push(resolve);
    });
  }

  unlockWrite(stamp: number): void {
    this.writer = false;
    this.stamp++;

    if (this.waitingWriters.length > 0) {
      const resolve = this.waitingWriters.shift()!;
      this.writer = true;
      this.stamp++;
      resolve(this.stamp);
    } else if (this.waitingReaders.length > 0) {
      const readers = this.waitingReaders.splice(0);
      this.readers = readers.length;
      for (const resolve of readers) {
        resolve(this.stamp);
      }
    }
  }

  tryOptimisticRead(): number {
    if (this.writer) {
      return 0;
    }
    return this.stamp;
  }

  validate(stamp: number): boolean {
    return stamp === this.stamp && !this.writer;
  }

  async tryConvertToWriteLock(stamp: number): Promise<number> {
    if (this.readers === 1 && !this.writer) {
      this.readers--;
      this.writer = true;
      this.stamp++;
      return this.stamp;
    }
    return 0;
  }
}
