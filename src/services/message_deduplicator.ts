import crypto from 'node:crypto';

export interface DeduplicatorOptions {
  windowSize?: number;
}

export interface Message {
  role: string;
  content: string;
}

export class MessageDeduplicator {
  private seen = new Set<string>();
  private history: string[] = [];
  private windowSize: number;
  private duplicateCount = 0;

  constructor(options: DeduplicatorOptions = {}) {
    this.windowSize = options.windowSize ?? 100;
  }

  isDuplicate(message: Message): boolean {
    const hash = this.hash(message);

    if (this.seen.has(hash)) {
      this.duplicateCount++;
      return true;
    }

    this.seen.add(hash);
    this.history.push(hash);

    if (this.history.length > this.windowSize) {
      const removed = this.history.shift()!;
      this.seen.delete(removed);
    }

    return false;
  }

  filter(messages: Message[]): Message[] {
    const result: Message[] = [];

    for (const msg of messages) {
      if (!this.isDuplicate(msg)) {
        result.push(msg);
      }
    }

    return result;
  }

  clear(): void {
    this.seen.clear();
    this.history = [];
    this.duplicateCount = 0;
  }

  getDuplicateCount(): number {
    return this.duplicateCount;
  }

  private hash(message: Message): string {
    const str = JSON.stringify(message);
    return crypto.createHash('sha256').update(str).digest('hex');
  }
}
