/**
 * CodeReviewSummaryBuilder - 代码审查摘要生成器
 *
 * 收集代码审查过程中的问题、建议和批准项，生成结构化审查报告。
 * 对应 Claude Code 中 review_diff 工具与代码审查输出的汇总逻辑。
 */

export type IssueSeverity = 'error' | 'warning' | 'info';

export interface ReviewIssue {
  file: string;
  line?: number;
  message: string;
  severity: IssueSeverity;
}

export interface ReviewSuggestion {
  file: string;
  line?: number;
  message: string;
}

export interface ReviewApproval {
  section: string;
  comment?: string;
}

export interface ReviewSummary {
  issues: ReviewIssue[];
  suggestions: ReviewSuggestion[];
  approvals: ReviewApproval[];
}

export class CodeReviewSummaryBuilder {
  private _issues: ReviewIssue[] = [];
  private _suggestions: ReviewSuggestion[] = [];
  private _approvals: ReviewApproval[] = [];

  /** 添加一个问题（可能阻止合并）*/
  addIssue(issue: ReviewIssue): void {
    this._issues.push(issue);
  }

  /** 添加一个非阻断性建议 */
  addSuggestion(suggestion: ReviewSuggestion): void {
    this._suggestions.push(suggestion);
  }

  /** 添加一个批准项 */
  addApproval(approval: ReviewApproval): void {
    this._approvals.push(approval);
  }

  /** 是否可以批准（无 error 级别问题）*/
  isApproved(): boolean {
    return !this._issues.some(i => i.severity === 'error');
  }

  /** error 级别问题数量 */
  errorCount(): number {
    return this._issues.filter(i => i.severity === 'error').length;
  }

  /** 构建结构化摘要 */
  build(): ReviewSummary {
    return {
      issues: [...this._issues],
      suggestions: [...this._suggestions],
      approvals: [...this._approvals],
    };
  }

  /** 生成 Markdown 格式报告 */
  toMarkdown(): string {
    const lines: string[] = ['# Code Review Summary', ''];

    if (this._issues.length > 0) {
      lines.push('## Issues');
      for (const issue of this._issues) {
        const loc = issue.line != null ? `:${issue.line}` : '';
        lines.push(`- [${issue.severity.toUpperCase()}] \`${issue.file}${loc}\` — ${issue.message}`);
      }
      lines.push('');
    }

    if (this._suggestions.length > 0) {
      lines.push('## Suggestions');
      for (const s of this._suggestions) {
        const loc = s.line != null ? `:${s.line}` : '';
        lines.push(`- \`${s.file}${loc}\` — ${s.message}`);
      }
      lines.push('');
    }

    if (this._approvals.length > 0) {
      lines.push('## Approvals');
      for (const a of this._approvals) {
        lines.push(`- ${a.section}${a.comment ? `: ${a.comment}` : ''}`);
      }
      lines.push('');
    }

    const verdict = this.isApproved() ? '✅ Approved' : '❌ Changes Requested';
    lines.push(`**Verdict:** ${verdict}`);
    return lines.join('\n');
  }

  /** 重置所有状态 */
  reset(): void {
    this._issues = [];
    this._suggestions = [];
    this._approvals = [];
  }
}
