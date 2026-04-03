/**
 * TDD: @mention 文件展开器测试
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  extractMentions,
  parseMentionPath,
  formatAttachment,
  expandMentions,
} from './mention_expander.js';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

describe('extractMentions', () => {
  it('returns empty array for input without mentions', () => {
    expect(extractMentions('hello world')).toEqual([]);
  });

  it('extracts simple file mention', () => {
    expect(extractMentions('check @README.md please')).toEqual(['README.md']);
  });

  it('extracts quoted path mention', () => {
    expect(extractMentions('see @"my file.txt"')).toEqual(['my file.txt']);
  });

  it('extracts mention with line range', () => {
    expect(extractMentions('@src/main.ts#L10-20')).toEqual(['src/main.ts#L10-20']);
  });

  it('extracts multiple mentions', () => {
    const result = extractMentions('see @file1.ts and @file2.ts');
    expect(result).toContain('file1.ts');
    expect(result).toContain('file2.ts');
    expect(result.length).toBe(2);
  });

  it('deduplicates mentions', () => {
    const result = extractMentions('@file.ts and again @file.ts');
    expect(result).toEqual(['file.ts']);
  });

  it('does not extract email addresses', () => {
    // emails have word char before @ so should not match
    const result = extractMentions('contact user@example.com');
    expect(result).toEqual([]);
  });
});

describe('parseMentionPath', () => {
  it('parses simple file path', () => {
    expect(parseMentionPath('src/main.ts')).toEqual({ filePath: 'src/main.ts' });
  });

  it('parses path with single line', () => {
    expect(parseMentionPath('main.ts#L10')).toEqual({
      filePath: 'main.ts',
      lineStart: 10,
    });
  });

  it('parses path with line range', () => {
    expect(parseMentionPath('main.ts#L10-20')).toEqual({
      filePath: 'main.ts',
      lineStart: 10,
      lineEnd: 20,
    });
  });
});

describe('formatAttachment', () => {
  it('wraps content in file XML tags', () => {
    const result = formatAttachment('test.ts', 'content here');
    expect(result).toContain('<file path="test.ts">');
    expect(result).toContain('content here');
    expect(result).toContain('</file>');
  });
});

describe('expandMentions', () => {
  let tmpDir: string;
  let tmpFile: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mention-test-'));
    tmpFile = path.join(tmpDir, 'hello.txt');
    fs.writeFileSync(tmpFile, 'line1\nline2\nline3\nline4\nline5');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns original prompt if no mentions', () => {
    const result = expandMentions('no mentions here', tmpDir);
    expect(result.expandedPrompt).toBe('no mentions here');
    expect(result.attachedFiles).toEqual([]);
  });

  it('expands file mention to file content', () => {
    const result = expandMentions('@hello.txt please review', tmpDir);
    expect(result.expandedPrompt).toContain('line1');
    expect(result.expandedPrompt).toContain('line2');
    expect(result.attachedFiles.length).toBe(1);
  });

  it('handles line range mention', () => {
    const result = expandMentions('@hello.txt#L2-3', tmpDir);
    expect(result.expandedPrompt).toContain('line2');
    expect(result.expandedPrompt).toContain('line3');
    expect(result.expandedPrompt).not.toContain('line4');
  });

  it('handles missing file gracefully', () => {
    const result = expandMentions('@nonexistent.txt', tmpDir);
    expect(result.expandedPrompt).toContain('未找到');
  });

  it('lists directory contents for dir mention', () => {
    fs.writeFileSync(path.join(tmpDir, 'a.ts'), 'a');
    fs.writeFileSync(path.join(tmpDir, 'b.ts'), 'b');
    const parentDir = path.dirname(tmpDir);
    const dirName = path.basename(tmpDir);
    const result = expandMentions(`@${dirName}`, parentDir);
    expect(result.expandedPrompt).toContain('a.ts');
  });
});

