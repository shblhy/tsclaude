import { randomBytes } from 'node:crypto';

export class SessionIdGenerator {
  generate(): string {
    return randomBytes(16).toString('hex');
  }

  generateWithPrefix(prefix: string): string {
    return `${prefix}-${randomBytes(8).toString('hex')}`;
  }

  isValid(id: string): boolean {
    return id.length >= 8 && /^[a-z0-9\-]+$/i.test(id);
  }

  generateTimestamped(): string {
    const ts = Date.now();
    const rand = randomBytes(8).toString('hex');
    return `${ts}-${rand}`;
  }

  extractTimestamp(id: string): number | null {
    const match = id.match(/^(\d+)-/);
    if (!match) return null;
    const ts = parseInt(match[1], 10);
    return isNaN(ts) ? null : ts;
  }
}
