/**
 * TDD: ClaudemdIncludeResolver
 *
 * 对应 Claude Code 的 CLAUDE.md @include 指令解析
 * 解析和处理 @include 引用，支持路径解析和循环检测
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ClaudemdIncludeResolver } from './claudemd_include_resolver.js';

describe('ClaudemdIncludeResolver', () => {
  it('returns content unchanged when no @include directives', () => {
    const r = new ClaudemdIncludeResolver();
    const result = r.parseIncludes('# Hello\nsome content', '/base');
    assert.deepEqual(result.includes, []);
    assert.equal(result.content, '# Hello\nsome content');
  });

  it('extracts single @include directive', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '# Header\n@include ./sub.md\nMore content';
    const result = r.parseIncludes(content, '/base');
    assert.equal(result.includes.length, 1);
    assert.equal(result.includes[0].path, './sub.md');
    assert.equal(result.includes[0].resolvedPath, '/base/sub.md');
  });

  it('extracts multiple @include directives', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '@include ./a.md\n@include ./b.md\n@include ../c.md';
    const result = r.parseIncludes(content, '/base/dir');
    assert.equal(result.includes.length, 3);
    assert.equal(result.includes[0].path, './a.md');
    assert.equal(result.includes[1].path, './b.md');
    assert.equal(result.includes[2].path, '../c.md');
  });

  it('resolves relative paths correctly', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '@include ../shared/rules.md';
    const result = r.parseIncludes(content, '/project/subdir');
    assert.equal(result.includes[0].resolvedPath, '/project/shared/rules.md');
  });

  it('resolves absolute paths unchanged', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '@include /absolute/path.md';
    const result = r.parseIncludes(content, '/base');
    assert.equal(result.includes[0].resolvedPath, '/absolute/path.md');
  });

  it('detects circular includes', () => {
    const r = new ClaudemdIncludeResolver();
    const seen = new Set(['/base/a.md']);
    assert.equal(r.isCircular('/base/a.md', seen), true);
    assert.equal(r.isCircular('/base/b.md', seen), false);
  });

  it('extracts include line numbers', () => {
    const r = new ClaudemdIncludeResolver();
    const content = 'line1\n@include ./foo.md\nline3';
    const result = r.parseIncludes(content, '/base');
    assert.equal(result.includes[0].lineNumber, 2);
  });

  it('handles @include with extra whitespace', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '@include  ./spaced.md ';
    const result = r.parseIncludes(content, '/base');
    assert.equal(result.includes[0].path, './spaced.md');
  });

  it('ignores inline @include (must be at line start)', () => {
    const r = new ClaudemdIncludeResolver();
    const content = 'some text @include ./not.md here';
    const result = r.parseIncludes(content, '/base');
    assert.equal(result.includes.length, 0);
  });

  it('buildResolvedContent replaces include lines with placeholder', () => {
    const r = new ClaudemdIncludeResolver();
    const content = 'before\n@include ./foo.md\nafter';
    const result = r.buildResolvedContent(content, '/base', {
      '/base/foo.md': 'included content',
    });
    assert.ok(result.includes('before'));
    assert.ok(result.includes('included content'));
    assert.ok(result.includes('after'));
    assert.ok(!result.includes('@include'));
  });

  it('buildResolvedContent leaves unresolved includes as-is', () => {
    const r = new ClaudemdIncludeResolver();
    const content = '@include ./missing.md';
    const result = r.buildResolvedContent(content, '/base', {});
    assert.ok(result.includes('@include ./missing.md'));
  });

  it('stripIncludes removes all @include lines', () => {
    const r = new ClaudemdIncludeResolver();
    const content = 'header\n@include ./a.md\nbody\n@include ./b.md\nfooter';
    const stripped = r.stripIncludes(content);
    assert.ok(!stripped.includes('@include'));
    assert.ok(stripped.includes('header'));
    assert.ok(stripped.includes('body'));
    assert.ok(stripped.includes('footer'));
  });
});
