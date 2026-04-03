export class ToolResultSizeEnforcer {
  constructor(private limit: number) {}

  getLimit(): number {
    return this.limit;
  }

  isWithinLimit(result: string): boolean {
    return result.length <= this.limit;
  }

  enforce(result: string): string {
    if (this.isWithinLimit(result)) return result;
    return result.slice(0, this.limit) + `\n[truncated: ${result.length - this.limit} bytes omitted]`;
  }

  getOverageBytes(result: string): number {
    return Math.max(0, result.length - this.limit);
  }

  formatSizeInfo(result: string): string {
    return `size=${result.length} limit=${this.limit}`;
  }
}
