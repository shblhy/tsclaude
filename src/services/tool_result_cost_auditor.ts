export class ToolResultCostAuditor {
  private _records: Array<{ tool: string; bytes: number }> = [];
  private _byTool = new Map<string, number>();

  record(tool: string, content: string): void {
    const bytes = Buffer.byteLength(content, "utf8");
    this._records.push({ tool, bytes });
    this._byTool.set(tool, (this._byTool.get(tool) ?? 0) + bytes);
  }

  get totalBytes(): number {
    let total = 0;
    for (const b of this._byTool.values()) total += b;
    return total;
  }

  get recordCount(): number {
    return this._records.length;
  }

  get toolCount(): number {
    return this._byTool.size;
  }

  get topTool(): string | undefined {
    let top: string | undefined;
    let max = 0;
    for (const [tool, bytes] of this._byTool) {
      if (bytes > max) { max = bytes; top = tool; }
    }
    return top;
  }

  get averageBytesPerRecord(): number {
    if (this._records.length === 0) return 0;
    return this.totalBytes / this._records.length;
  }

  byTool(): Record<string, number> {
    return Object.fromEntries(this._byTool);
  }

  exceedsThreshold(thresholdBytes: number): boolean {
    return this.totalBytes > thresholdBytes;
  }

  clear(): void {
    this._records = [];
    this._byTool.clear();
  }
}
