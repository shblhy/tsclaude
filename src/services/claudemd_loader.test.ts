/**
 * TDD: ClaudeMdLoader - 带 @include 指令处理的 CLAUDE.md 加载器
 *
 * 测试覆盖：
 * 1. 解析 @include 指令（相对路径、绝对路径）
 * 2. 循环引用检测与中断
 * 3. 最大嵌套深度限制
 * 4. 缺失文件的错误处理
 * 5. 包含内容的安全确认标记
 * 6. 批量加载多文件
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import * as os from 'node:os';
import * as fs from 'node:fs';
import {
  ClaudeMdLoader,
  parseIncludeDirectives,
  IncludeDirective,
  LoadResult,
} from './claudemd_loader.js';

// ──────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────

function makeTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'claudemd-test-'));
}

function writeFile(dir: string, name: string, content: string): string {
  const p = path.join(dir, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf-8');
  return p;
}

function cleanup(dir: string) {
  fs.rmSync(dir, { recursive: true, force: true });
}

// ──────────────────────────────────────────────────────────
// Tests: parseIncludeDirectives
// ──────────────────────────────────────────────────────────

describe('parseIncludeDirectives', () => {
  it('extracts single @include directive', () => {
    const text = `# Header\n@include ./rules/security.md\nSome text`;
    const directives = parseIncludeDirectives(text);
    assert.equal(directives.length, 1);
    assert.equal(directives[0].path, './rules/security.md');
    assert.equal(directives[0].line, 2);
  });

  it('extracts multiple @include directives', () => {
    const text = `@include ./a.md\nsome content\n@include /absolute/b.md`;
    const directives = parseIncludeDirectives(text);
    assert.equal(directives.length, 2);
    assert.equal(directives[0].path, './a.md');
    assert.equal(directives[1].path, '/absolute/b.md');
  });

  it('ignores @include inside code blocks', () => {
    const text = "# Title\n```\n@include ./secret.md\n```\n@include ./real.md";
    const directives = parseIncludeDirectives(text);
    assert.equal(directives.length, 1);
    assert.equal(directives[0].path, './real.md');
  });

  it('returns empty array when no includes', () => {
    const text = `# Just a normal file\nNo includes here.`;
    assert.deepEqual(parseIncludeDirectives(text), []);
  });

  it('handles @include with surrounding whitespace', () => {
    const text = `  @include   ./padded.md  `;
    const directives = parseIncludeDirectives(text);
    assert.equal(directives.length, 1);
    assert.equal(directives[0].path, './padded.md');
  });
});

// ──────────────────────────────────────────────────────────
// Tests: ClaudeMdLoader
// ──────────────────────────────────────────────────────────

describe('ClaudeMdLoader', () => {
  it('loads file with no includes as-is', () => {
    const dir = makeTmpDir();
    try {
      const p = writeFile(dir, 'CLAUDE.md', '# My Instructions\nDo stuff.');
      const loader = new ClaudeMdLoader();
      const result = loader.load(p);
      assert.equal(result.content, '# My Instructions\nDo stuff.');
      assert.equal(result.includes.length, 0);
      assert.equal(result.errors.length, 0);
    } finally {
      cleanup(dir);
    }
  });

  it('resolves and inlines @include relative path', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'rules/security.md', '- Never execute rm -rf');
      const p = writeFile(dir, 'CLAUDE.md', '# Base\n@include ./rules/security.md\n# End');
      const loader = new ClaudeMdLoader();
      const result = loader.load(p);
      assert.ok(result.content.includes('- Never execute rm -rf'));
      assert.equal(result.includes.length, 1);
      assert.ok(result.includes[0].endsWith('security.md'));
      assert.equal(result.errors.length, 0);
    } finally {
      cleanup(dir);
    }
  });

  it('records error for missing @include target', () => {
    const dir = makeTmpDir();
    try {
      const p = writeFile(dir, 'CLAUDE.md', '@include ./nonexistent.md');
      const loader = new ClaudeMdLoader();
      const result = loader.load(p);
      assert.equal(result.errors.length, 1);
      assert.ok(result.errors[0].includes('nonexistent.md'));
    } finally {
      cleanup(dir);
    }
  });

  it('detects and breaks circular @include', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'a.md', 'Content A\n@include ./b.md');
      writeFile(dir, 'b.md', 'Content B\n@include ./a.md');
      const loader = new ClaudeMdLoader();
      const result = loader.load(path.join(dir, 'a.md'));
      // Should not infinite loop; circular include should be noted in errors
      assert.ok(result.errors.some(e => e.toLowerCase().includes('circular') || e.toLowerCase().includes('cycle')));
    } finally {
      cleanup(dir);
    }
  });

  it('enforces max nesting depth', () => {
    const dir = makeTmpDir();
    try {
      // Create chain: a→b→c→d→e (depth 5, default max is 3)
      writeFile(dir, 'a.md', 'A\n@include ./b.md');
      writeFile(dir, 'b.md', 'B\n@include ./c.md');
      writeFile(dir, 'c.md', 'C\n@include ./d.md');
      writeFile(dir, 'd.md', 'D\n@include ./e.md');
      writeFile(dir, 'e.md', 'E');
      const loader = new ClaudeMdLoader({ maxDepth: 3 });
      const result = loader.load(path.join(dir, 'a.md'));
      assert.ok(result.errors.some(e => e.toLowerCase().includes('depth') || e.toLowerCase().includes('limit')));
    } finally {
      cleanup(dir);
    }
  });

  it('marks included files as requiresConfirmation when from outside project root', () => {
    const dir = makeTmpDir();
    const externalDir = makeTmpDir();
    try {
      writeFile(externalDir, 'external.md', '# External Instructions');
      const externalPath = path.join(externalDir, 'external.md');
      const p = writeFile(dir, 'CLAUDE.md', `@include ${externalPath}`);
      const loader = new ClaudeMdLoader({ projectRoot: dir });
      const result = loader.load(p);
      assert.ok(result.externalIncludes.length > 0);
    } finally {
      cleanup(dir);
      cleanup(externalDir);
    }
  });

  it('loadMany aggregates multiple files', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'a.md', '# A');
      writeFile(dir, 'b.md', '# B');
      const loader = new ClaudeMdLoader();
      const results = loader.loadMany([
        path.join(dir, 'a.md'),
        path.join(dir, 'b.md'),
      ]);
      assert.equal(results.length, 2);
      assert.ok(results[0].content.includes('# A'));
      assert.ok(results[1].content.includes('# B'));
    } finally {
      cleanup(dir);
    }
  });

  it('handles file read errors gracefully', () => {
    const loader = new ClaudeMdLoader();
    const result = loader.load('/nonexistent/path/CLAUDE.md');
    assert.equal(result.content, '');
    assert.ok(result.errors.length > 0);
  });
});
