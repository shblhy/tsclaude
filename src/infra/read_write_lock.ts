/**
 * 第1层：基础设施层 - ReadWriteLock
 *
 * 核心职责：
 * - 读写锁，允许多个读者或单个写者
 * - 读者之间不互斥，写者独占
 * - 写者等待所有读者完成，读者等待写者完成
 */

export class ReadWriteLock {
  private readers = 0;
  private writer = false;
  private waitingReaders: (() => void)[] = [];
  private waitingWriters: (() => void)[] = [];

  async readLock<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquireRead();
    try {
      return await fn();
    } finally {
      this.releaseRead();
    }
  }

  async writeLock<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquireWrite();
    try {
      return await fn();
    } finally {
      this.releaseWrite();
    }
  }

  private async acquireRead(): Promise<void> {
    if (!this.writer && this.waitingWriters.length === 0) {
      this.readers++;
      return;
    }

    return new Promise<void>(resolve => {
      this.waitingReaders.push(resolve);
    });
  }

  private releaseRead(): void {
    this.readers--;
    if (this.readers === 0 && this.waitingWriters.length > 0) {
      const resolve = this.waitingWriters.shift()!;
      this.writer = true;
      resolve();
    }
  }

  private async acquireWrite(): Promise<void> {
    if (!this.writer && this.readers === 0) {
      this.writer = true;
      return;
    }

    return new Promise<void>(resolve => {
      this.waitingWriters.push(resolve);
    });
  }

  private releaseWrite(): void {
    this.writer = false;

    if (this.waitingWriters.length > 0) {
      const resolve = this.waitingWriters.shift()!;
      this.writer = true;
      resolve();
    } else if (this.waitingReaders.length > 0) {
      const readers = this.waitingReaders.splice(0);
      this.readers = readers.length;
      for (const resolve of readers) {
        resolve();
      }
    }
  }
}
