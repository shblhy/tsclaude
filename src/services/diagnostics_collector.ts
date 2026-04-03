/**
 * DiagnosticsCollector - 诊断信息收集器
 *
 * 收集运行时信息、内存使用、配置状态等诊断数据
 * 对应 Claude Code 的 doctor 命令和诊断系统
 */

export type DiagnosticLevel = 'info' | 'warning' | 'error';

export interface DiagnosticEntry {
  category: string;
  status: string;
  message: string;
  level: DiagnosticLevel;
  timestamp: number;
}

export interface RuntimeInfo {
  nodeVersion: string;
  platform: string;
  arch: string;
}

export interface MemoryInfo {
  heapUsedMb: number;
  heapTotalMb: number;
  rssMb: number;
}

export interface DiagnosticReport {
  entries: DiagnosticEntry[];
  hasErrors: boolean;
  hasWarnings: boolean;
  runtime: RuntimeInfo;
  memory: MemoryInfo;
  timestamp: number;
}

export class DiagnosticsCollector {
  private entries: DiagnosticEntry[] = [];

  collectRuntime(): RuntimeInfo {
    return {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
    };
  }

  collectMemory(): MemoryInfo {
    const mem = process.memoryUsage();
    const toMb = (bytes: number) => Math.round(bytes / 1024 / 1024 * 100) / 100;
    return {
      heapUsedMb: toMb(mem.heapUsed),
      heapTotalMb: toMb(mem.heapTotal),
      rssMb: toMb(mem.rss),
    };
  }

  addEntry(category: string, status: string, message: string, level: DiagnosticLevel = 'info'): void {
    this.entries.push({ category, status, message, level, timestamp: Date.now() });
  }

  addWarning(category: string, message: string): void {
    this.addEntry(category, 'warning', message, 'warning');
  }

  addError(category: string, message: string): void {
    this.addEntry(category, 'error', message, 'error');
  }

  getEntries(): DiagnosticEntry[] {
    return [...this.entries];
  }

  hasErrors(): boolean {
    return this.entries.some(e => e.level === 'error');
  }

  hasWarnings(): boolean {
    return this.entries.some(e => e.level === 'warning');
  }

  clear(): void {
    this.entries = [];
  }

  buildReport(): DiagnosticReport {
    return {
      entries: this.getEntries(),
      hasErrors: this.hasErrors(),
      hasWarnings: this.hasWarnings(),
      runtime: this.collectRuntime(),
      memory: this.collectMemory(),
      timestamp: Date.now(),
    };
  }
}
