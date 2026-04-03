import { randomBytes } from 'node:crypto';

interface ToolCallEntry {
  toolName: string;
  input: unknown;
  completed: boolean;
  result?: unknown;
}

export class ToolCallIdTracker {
  private calls = new Map<string, ToolCallEntry>();

  generate(): string {
    return `call_${randomBytes(8).toString('hex')}`;
  }

  track(id: string, toolName: string, input: unknown): void {
    this.calls.set(id, { toolName, input, completed: false });
  }

  isTracked(id: string): boolean {
    return this.calls.has(id);
  }

  getCall(id: string): ToolCallEntry | null {
    return this.calls.get(id) ?? null;
  }

  markComplete(id: string, result: unknown): void {
    const entry = this.calls.get(id);
    if (entry) {
      entry.completed = true;
      entry.result = result;
    }
  }

  getPendingCount(): number {
    return Array.from(this.calls.values()).filter(e => !e.completed).length;
  }

  reset(): void {
    this.calls.clear();
  }
}
