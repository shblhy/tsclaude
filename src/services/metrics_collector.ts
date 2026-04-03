type ToolStats = { count: number; totalTime: number };

export class MetricsCollector {
  private apiLatencies: number[] = [];
  private toolStats = new Map<string, ToolStats>();
  private inputTokens = 0;
  private outputTokens = 0;

  recordApiCall(latency: number): void {
    this.apiLatencies.push(latency);
  }

  getAverageApiLatency(): number {
    if (this.apiLatencies.length === 0) return 0;
    return this.apiLatencies.reduce((a, b) => a + b, 0) / this.apiLatencies.length;
  }

  recordToolExecution(tool: string, time: number): void {
    const stats = this.toolStats.get(tool) ?? { count: 0, totalTime: 0 };
    stats.count++;
    stats.totalTime += time;
    this.toolStats.set(tool, stats);
  }

  getToolStats(tool: string): { count: number; avgTime: number } {
    const stats = this.toolStats.get(tool);
    if (!stats) return { count: 0, avgTime: 0 };
    return { count: stats.count, avgTime: stats.totalTime / stats.count };
  }

  recordTokens(input: number, output: number): void {
    this.inputTokens += input;
    this.outputTokens += output;
  }

  getTotalTokens(): { input: number; output: number } {
    return { input: this.inputTokens, output: this.outputTokens };
  }
}
