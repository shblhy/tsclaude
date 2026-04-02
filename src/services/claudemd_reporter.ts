/**
 * CLAUDE.md 加载报告器
 *
 * 对应 Claude Code 的多层 CLAUDE.md 加载可见性机制
 *
 * 功能：
 * 1. 接收 ClaudeMdEntry[] 数组（来自 loadClaudeMdChain）
 * 2. 为每个条目计算 token 估算、内容预览
 * 3. 汇总总 token 数
 * 4. formatLoadReport() 生成可读的加载报告
 *
 * 帮助用户了解 AI 正在使用哪些指令文件及其 token 占用
 */
import type { ClaudeMdEntry } from './claudemd.js';

/** 报告中的单个条目信息 */
export interface ClaudeMdReportEntry {
  /** 条目类型 */
  type: 'user' | 'project' | 'local' | 'rules';
  /** 文件来源路径 */
  source: string;
  /** 估算 token 数 */
  tokens: number;
  /** 内容预览（最多 80 字符，单行） */
  preview: string;
}

/** 完整加载报告 */
export interface ClaudeMdLoadReport {
  /** 所有条目信息 */
  entries: ClaudeMdReportEntry[];
  /** 总估算 token 数 */
  totalTokens: number;
}

/** 简单 token 估算（约 3.5 字符/token） */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3.5);
}

/** 提取内容预览（单行，最多 80 字符） */
function makePreview(content: string, maxLen = 80): string {
  const firstLine = content
    .split('\n')
    .map(l => l.trim())
    .find(l => l.length > 0) ?? '';
  if (firstLine.length <= maxLen) return firstLine;
  return firstLine.slice(0, maxLen - 3) + '...';
}

/** 类型标签（中英文） */
const TYPE_LABELS: Record<ClaudeMdEntry['type'], string> = {
  user: 'user (用户全局)',
  project: 'project (项目)',
  local: 'local (本地私有)',
  rules: 'rules (规则)',
};

/**
 * CLAUDE.md 加载报告器
 *
 * 用法：
 * ```ts
 * const chain = loadClaudeMdChain(cwd);
 * const reporter = new ClaudeMdReporter(chain);
 * console.log(formatLoadReport(reporter.getReport()));
 * ```
 */
export class ClaudeMdReporter {
  private entries: ClaudeMdEntry[];

  constructor(entries: ClaudeMdEntry[]) {
    this.entries = entries;
  }

  /**
   * 生成加载报告
   */
  getReport(): ClaudeMdLoadReport {
    const reportEntries: ClaudeMdReportEntry[] = this.entries.map(entry => ({
      type: entry.type,
      source: entry.source,
      tokens: estimateTokens(entry.content),
      preview: makePreview(entry.content),
    }));

    const totalTokens = reportEntries.reduce((s, e) => s + e.tokens, 0);

    return {
      entries: reportEntries,
      totalTokens,
    };
  }
}

/**
 * 格式化 CLAUDE.md 加载报告为可读文本
 *
 * 输出示例：
 * ```
 * CLAUDE.md 加载报告（共 3 个文件，约 450 tokens）
 *
 *   [user]    ~/.claude/CLAUDE.md           (120 tokens)
 *             "请使用中文交流。"
 *
 *   [project] /project/CLAUDE.md            (200 tokens)
 *             "# TypeScript 项目规范..."
 *
 *   [local]   /project/CLAUDE.local.md      (130 tokens)
 *             "# 私有本地指令..."
 * ```
 */
export function formatLoadReport(report: ClaudeMdLoadReport): string {
  if (report.entries.length === 0) {
    return '（未找到 CLAUDE.md 文件）';
  }

  const lines: string[] = [
    `CLAUDE.md 加载报告（共 ${report.entries.length} 个文件，约 ${report.totalTokens} tokens）`,
    '',
  ];

  for (const entry of report.entries) {
    const typeLabel = `[${entry.type}]`.padEnd(12);
    const tokenInfo = `(${entry.tokens} tokens)`;
    lines.push(`  ${typeLabel} ${entry.source.padEnd(45)} ${tokenInfo}`);
    if (entry.preview) {
      lines.push(`             "${entry.preview}"`);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd();
}
