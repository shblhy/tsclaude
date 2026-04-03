/**
 * ErrorContextAggregator
 *
 * 对应 Claude Code 的 error_context_enricher.ts
 * 汇总多个错误上下文，生成用于 Bug Report / 诊断的聚合视图
 */

export enum ErrorSeverity {
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

export interface ErrorEntry {
  message: string;
  stack?: string;
  severity: ErrorSeverity;
  context: Record<string, unknown>;
  timestamp: string;
}

export interface ErrorSummary {
  total: number;
  warning: number;
  error: number;
  critical: number;
}

export class ErrorContextAggregator {
  private readonly _entries: ErrorEntry[] = [];

  addError(
    error: Error,
    context: Record<string, unknown>,
    severity: ErrorSeverity = ErrorSeverity.ERROR
  ): void {
    this._entries.push({
      message: error.message,
      stack: error.stack,
      severity,
      context,
      timestamp: new Date().toISOString(),
    });
  }

  get errorCount(): number {
    return this._entries.length;
  }

  entries(): ErrorEntry[] {
    return [...this._entries];
  }

  get hasCritical(): boolean {
    return this._entries.some((e) => e.severity === ErrorSeverity.CRITICAL);
  }

  filterBySeverity(severity: ErrorSeverity): ErrorEntry[] {
    return this._entries.filter((e) => e.severity === severity);
  }

  summary(): ErrorSummary {
    return {
      total: this._entries.length,
      warning: this.filterBySeverity(ErrorSeverity.WARNING).length,
      error: this.filterBySeverity(ErrorSeverity.ERROR).length,
      critical: this.filterBySeverity(ErrorSeverity.CRITICAL).length,
    };
  }

  clear(): void {
    this._entries.length = 0;
  }

  formatReport(): string {
    if (this._entries.length === 0) return 'No errors recorded.';
    const lines: string[] = [`=== Error Report (${this._entries.length} entries) ===`];
    for (const entry of this._entries) {
      lines.push(`[${entry.severity}] ${entry.message}`);
      const ctx = Object.entries(entry.context)
        .map(([k, v]) => `  ${k}: ${v}`)
        .join('\n');
      if (ctx) lines.push(ctx);
    }
    return lines.join('\n');
  }
}
