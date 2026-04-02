/**
 * 第3层：业务逻辑层 - Git blame 输出解析器
 *
 * 解析 git blame 输出为结构化数据：
 * - 行级 commit/作者/日期/内容
 * - 作者统计（行数、百分比）
 * - 行范围过滤
 * - 格式化输出
 */

export interface BlameLine {
  commit: string;
  author: string;
  date?: string;
  lineNumber: number;
  content: string;
}

export interface AuthorStat {
  author: string;
  lineCount: number;
  percentage: number;
}

export interface BlameStats {
  totalLines: number;
  authorCount: number;
  commitCount: number;
  byAuthor: AuthorStat[];
}

// git blame 标准输出格式: hash (Author Date LineNum) content
const BLAME_REGEX = /^([0-9a-f]+)\s+\((.+?)\s+(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\s+[+-]\d{4})\s+(\d+)\)\s(.*)$/;

export class GitBlameParser {
  /** 解析 git blame 输出 */
  static parse(output: string): BlameLine[] {
    if (!output || !output.trim()) return [];

    const lines: BlameLine[] = [];

    for (const line of output.split('\n')) {
      if (!line.trim()) continue;

      const match = line.match(BLAME_REGEX);
      if (match) {
        lines.push({
          commit: match[1],
          author: match[2].trim(),
          date: match[3].trim(),
          lineNumber: parseInt(match[4], 10),
          content: match[5],
        });
      }
    }

    return lines;
  }

  /** 统计 */
  static stats(lines: BlameLine[]): BlameStats {
    if (lines.length === 0) {
      return { totalLines: 0, authorCount: 0, commitCount: 0, byAuthor: [] };
    }

    const authorLines = new Map<string, number>();
    const commits = new Set<string>();

    for (const line of lines) {
      authorLines.set(line.author, (authorLines.get(line.author) ?? 0) + 1);
      commits.add(line.commit);
    }

    const byAuthor: AuthorStat[] = [...authorLines.entries()]
      .map(([author, lineCount]) => ({
        author,
        lineCount,
        percentage: Math.round((lineCount / lines.length) * 100),
      }))
      .sort((a, b) => b.lineCount - a.lineCount);

    return {
      totalLines: lines.length,
      authorCount: authorLines.size,
      commitCount: commits.size,
      byAuthor,
    };
  }

  /** 按行范围过滤 */
  static filterByLines(lines: BlameLine[], start: number, end: number): BlameLine[] {
    return lines.filter(l => l.lineNumber >= start && l.lineNumber <= end);
  }

  /** 格式化统计 */
  static formatStats(stats: BlameStats): string {
    if (stats.totalLines === 0) return '无 blame 数据';

    const parts: string[] = [];
    parts.push(`总行数: ${stats.totalLines} | 作者: ${stats.authorCount} | Commits: ${stats.commitCount}`);
    parts.push('');

    for (const a of stats.byAuthor) {
      const bar = '█'.repeat(Math.max(1, Math.round(a.percentage / 5)));
      parts.push(`  ${a.author.padEnd(15)} ${String(a.lineCount).padStart(5)} 行 (${String(a.percentage).padStart(3)}%) ${bar}`);
    }

    return parts.join('\n');
  }
}
