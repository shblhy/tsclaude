import { describe, it, expect, beforeEach } from 'vitest';
import { CodeReviewSummaryBuilder } from './code_review_summary_builder';

describe('CodeReviewSummaryBuilder', () => {
  let builder: CodeReviewSummaryBuilder;

  beforeEach(() => {
    builder = new CodeReviewSummaryBuilder();
  });

  it('builds empty summary when no items added', () => {
    const s = builder.build();
    expect(s.issues).toHaveLength(0);
    expect(s.suggestions).toHaveLength(0);
    expect(s.approvals).toHaveLength(0);
  });

  it('addIssue adds a blocking issue', () => {
    builder.addIssue({ file: 'src/a.ts', line: 10, message: 'null deref', severity: 'error' });
    const s = builder.build();
    expect(s.issues).toHaveLength(1);
  });

  it('addSuggestion adds a non-blocking suggestion', () => {
    builder.addSuggestion({ file: 'src/b.ts', message: 'use const' });
    const s = builder.build();
    expect(s.suggestions).toHaveLength(1);
  });

  it('addApproval records approved section', () => {
    builder.addApproval({ section: 'error handling', comment: 'LGTM' });
    const s = builder.build();
    expect(s.approvals).toHaveLength(1);
  });

  it('isApproved returns false when blocking issues exist', () => {
    builder.addIssue({ file: 'src/c.ts', line: 5, message: 'unused var', severity: 'error' });
    expect(builder.isApproved()).toBe(false);
  });

  it('isApproved returns true when only suggestions (no errors)', () => {
    builder.addSuggestion({ file: 'src/d.ts', message: 'rename var' });
    expect(builder.isApproved()).toBe(true);
  });

  it('isApproved returns true when no issues at all', () => {
    expect(builder.isApproved()).toBe(true);
  });

  it('errorCount returns count of error-severity issues', () => {
    builder.addIssue({ file: 'f.ts', line: 1, message: 'e1', severity: 'error' });
    builder.addIssue({ file: 'f.ts', line: 2, message: 'w1', severity: 'warning' });
    expect(builder.errorCount()).toBe(1);
  });

  it('toMarkdown produces readable output', () => {
    builder.addIssue({ file: 'src/x.ts', line: 42, message: 'missing return type', severity: 'error' });
    builder.addSuggestion({ file: 'src/x.ts', message: 'consider early return' });
    const md = builder.toMarkdown();
    expect(md).toContain('missing return type');
    expect(md).toContain('consider early return');
  });

  it('reset clears all state', () => {
    builder.addIssue({ file: 'a.ts', line: 1, message: 'err', severity: 'error' });
    builder.reset();
    expect(builder.build().issues).toHaveLength(0);
  });
});
