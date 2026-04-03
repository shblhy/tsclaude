export type ExecutionStatus = "pending" | "success" | "error";

export interface TimelineEntry {
  id: string;
  toolName: string;
  input: Record<string, unknown>;
  startedAt: number;
  endedAt?: number;
  durationMs?: number;
  status: ExecutionStatus;
  errorMessage?: string;
}

export class ToolExecutionTimeline {
  private entries = new Map<string, TimelineEntry>();
  private order: string[] = [];

  recordStart(id: string, toolName: string, input: Record<string, unknown>): void {
    const entry: TimelineEntry = { id, toolName, input, startedAt: Date.now(), status: "pending" };
    this.entries.set(id, entry);
    this.order.push(id);
  }

  recordEnd(id: string, status: "success" | "error", errorMessage?: string): void {
    const entry = this.entries.get(id);
    if (!entry) return;
    const endedAt = Date.now();
    entry.endedAt = endedAt;
    entry.durationMs = endedAt - entry.startedAt;
    entry.status = status;
    if (errorMessage) entry.errorMessage = errorMessage;
  }

  getEntry(id: string): TimelineEntry | undefined {
    return this.entries.get(id);
  }

  getAll(): TimelineEntry[] {
    return this.order.map(id => this.entries.get(id)!);
  }

  entryCount(): number {
    return this.entries.size;
  }

  pendingIds(): string[] {
    return this.order.filter(id => this.entries.get(id)?.status === "pending");
  }

  totalDuration(): number {
    let total = 0;
    for (const entry of this.entries.values()) {
      if (entry.durationMs !== undefined) total += entry.durationMs;
    }
    return total;
  }

  successCount(): number {
    let n = 0;
    for (const e of this.entries.values()) if (e.status === "success") n++;
    return n;
  }

  errorCount(): number {
    let n = 0;
    for (const e of this.entries.values()) if (e.status === "error") n++;
    return n;
  }

  byTool(toolName: string): TimelineEntry[] {
    return this.getAll().filter(e => e.toolName === toolName);
  }

  clear(): void {
    this.entries.clear();
    this.order = [];
  }
}
