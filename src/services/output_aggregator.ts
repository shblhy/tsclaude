export interface ToolOutput {
  output: string;
  error?: string;
}

export interface AggregatedEntry {
  id: string;
  output: ToolOutput;
}

export class OutputAggregator {
  private entries = new Map<string, ToolOutput>();
  private order: string[] = [];
  private expectedIds: Set<string>;

  constructor(expectedIds?: string[]) {
    this.expectedIds = new Set(expectedIds ?? []);
  }

  record(id: string, output: ToolOutput): void {
    if (!this.entries.has(id)) {
      this.order.push(id);
    }
    this.entries.set(id, output);
  }

  get(id: string): ToolOutput | undefined {
    return this.entries.get(id);
  }

  isComplete(): boolean {
    if (this.expectedIds.size === 0) return false;
    for (const id of this.expectedIds) {
      if (!this.entries.has(id)) return false;
    }
    return true;
  }

  all(): AggregatedEntry[] {
    return this.order.map((id) => ({ id, output: this.entries.get(id)! }));
  }

  merge(): ToolOutput[] {
    return this.order.map((id) => this.entries.get(id)!);
  }

  hasError(): boolean {
    for (const out of this.entries.values()) {
      if (out.error !== undefined) return true;
    }
    return false;
  }

  errors(): AggregatedEntry[] {
    return this.all().filter((e) => e.output.error !== undefined);
  }

  get count(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
    this.order = [];
    this.expectedIds.clear();
  }
}
