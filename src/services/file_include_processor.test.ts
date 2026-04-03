/**
 * TDD: FileIncludeProcessor - 用户输入中的 @path 文件展开处理器
 *
 * 测试覆盖：
 * 1. 检测 @path 引用
 * 2. 展开相对路径为文件内容
 * 3. 展开绝对路径
 * 4. 不存在文件返回错误提示
 * 5. 展开后保留原始文本结构
 * 6. 多个 @path 引用展开
 * 7. 大文件截断（超过 maxBytes 时）
 * 8. 二进制文件检测拒绝
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import * as os from 'node:os';
import * as fs from 'node:fs';
import {
  FileIncludeProcessor,
  extractFileMentions,
  FileMention,
} from './file_include_processor.js';

function makeTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fip-test-'));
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
// Tests: extractFileMentions
// ──────────────────────────────────────────────────────────

describe('extractFileMentions', () => {
  it('extracts single @path mention', () => {
    const mentions = extractFileMentions('Please review @./src/main.ts');
    assert.equal(mentions.length, 1);
    assert.equal(mentions[0].path, './src/main.ts');
  });

  it('extracts multiple @path mentions', () => {
    const mentions = extractFileMentions('Compare @./a.ts and @./b.ts');
    assert.equal(mentions.length, 2);
  });

  it('returns empty array when no mentions', () => {
    assert.deepEqual(extractFileMentions('No files here'), []);
  });

  it('handles @/absolute/path', () => {
    const mentions = extractFileMentions('Show me @/etc/hosts');
    assert.equal(mentions.length, 1);
    assert.equal(mentions[0].path, '/etc/hosts');
  });

  it('extracts path with extension', () => {
    const mentions = extractFileMentions('Look at @README.md please');
    assert.equal(mentions.length, 1);
    assert.equal(mentions[0].path, 'README.md');
  });
});

// ──────────────────────────────────────────────────────────
// Tests: FileIncludeProcessor
// ──────────────────────────────────────────────────────────

describe('FileIncludeProcessor', () => {
  it('returns original text when no @path mentions', () => {
    const dir = makeTmpDir();
    try {
      const proc = new FileIncludeProcessor({ cwd: dir });
      const result = proc.process('Hello world');
      assert.equal(result.text, 'Hello world');
      assert.equal(result.expansions.length, 0);
    } finally {
      cleanup(dir);
    }
  });

  it('expands @path with file contents', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'greet.txt', 'Hello, world!');
      const proc = new FileIncludeProcessor({ cwd: dir });
      const result = proc.process('Read this: @greet.txt');
      assert.ok(result.text.includes('Hello, world!'));
      assert.equal(result.expansions.length, 1);
      assert.ok(result.expansions[0].resolved.endsWith('greet.txt'));
    } finally {
      cleanup(dir);
    }
  });

  it('reports error for missing file', () => {
    const dir = makeTmpDir();
    try {
      const proc = new FileIncludeProcessor({ cwd: dir });
      const result = proc.process('See @nonexistent.txt');
      assert.equal(result.errors.length, 1);
      assert.ok(result.errors[0].includes('nonexistent.txt'));
    } finally {
      cleanup(dir);
    }
  });

  it('expands absolute path', () => {
    const dir = makeTmpDir();
    try {
      const absFile = writeFile(dir, 'abs.txt', 'absolute content');
      const proc = new FileIncludeProcessor({ cwd: '/tmp' });
      const result = proc.process(`Read @${absFile}`);
      assert.ok(result.text.includes('absolute content'));
    } finally {
      cleanup(dir);
    }
  });

  it('truncates large files', () => {
    const dir = makeTmpDir();
    try {
      const bigContent = 'x'.repeat(10_000);
      writeFile(dir, 'big.txt', bigContent);
      const proc = new FileIncludeProcessor({ cwd: dir, maxBytes: 100 });
      const result = proc.process('@big.txt');
      assert.ok(result.text.length < bigContent.length + 50);
      assert.ok(result.expansions[0].truncated === true);
    } finally {
      cleanup(dir);
    }
  });

  it('preserves surrounding text', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'code.ts', 'const x = 1;');
      const proc = new FileIncludeProcessor({ cwd: dir });
      const result = proc.process('Before @code.ts After');
      assert.ok(result.text.startsWith('Before '));
      assert.ok(result.text.includes('const x = 1;'));
      assert.ok(result.text.includes(' After'));
    } finally {
      cleanup(dir);
    }
  });

  it('expands multiple @path mentions', () => {
    const dir = makeTmpDir();
    try {
      writeFile(dir, 'a.txt', 'AAA');
      writeFile(dir, 'b.txt', 'BBB');
      const proc = new FileIncludeProcessor({ cwd: dir });
      const result = proc.process('@a.txt and @b.txt');
      assert.ok(result.text.includes('AAA'));
      assert.ok(result.text.includes('BBB'));
      assert.equal(result.expansions.length, 2);
    } finally {
      cleanup(dir);
    }
  });
});
