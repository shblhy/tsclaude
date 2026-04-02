/**
 * 测试 @mention 文件附件展开
 *
 * 对应 Claude Code 的 processAtMentionedFiles / extractAtMentionedFiles
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

function tmpDir(): string {
  const d = path.join(os.tmpdir(), `tsclaude-mention-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function load() {
  return await import('../src/services/mention_expander.js');
}

// ── extractMentions 解析 ─────────────────────────────────────────

describe('extractMentions', () => {
  it('should extract single @file', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('check @src/main.ts please');
    assert.deepStrictEqual(r, ['src/main.ts']);
  });

  it('should extract multiple @files', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('compare @a.ts and @b.ts');
    assert.deepStrictEqual(r, ['a.ts', 'b.ts']);
  });

  it('should extract quoted paths with spaces', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('read @"my file.txt" now');
    assert.deepStrictEqual(r, ['my file.txt']);
  });

  it('should extract absolute paths', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('check @/tmp/test.ts');
    assert.deepStrictEqual(r, ['/tmp/test.ts']);
  });

  it('should deduplicate', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('@a.ts and @a.ts');
    assert.deepStrictEqual(r, ['a.ts']);
  });

  it('should return empty for no mentions', async () => {
    const { extractMentions } = await load();
    assert.deepStrictEqual(extractMentions('no mentions here'), []);
  });

  it('should not extract email addresses', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('send to user@example.com');
    // @ inside word without leading space should not match
    assert.deepStrictEqual(r, []);
  });

  it('should handle @ at start of line', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('@README.md explain this');
    assert.deepStrictEqual(r, ['README.md']);
  });

  it('should extract @dir/ paths', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('scan @src/tools/');
    assert.deepStrictEqual(r, ['src/tools/']);
  });

  it('should handle line range syntax @file#L10-20', async () => {
    const { extractMentions } = await load();
    const r = extractMentions('check @src/main.ts#L10-20');
    assert.deepStrictEqual(r, ['src/main.ts#L10-20']);
  });
});

// ── parseMentionPath 解析路径和行范围 ────────────────────────────

describe('parseMentionPath', () => {
  it('should parse plain path', async () => {
    const { parseMentionPath } = await load();
    const r = parseMentionPath('src/main.ts');
    assert.strictEqual(r.filePath, 'src/main.ts');
    assert.strictEqual(r.lineStart, undefined);
    assert.strictEqual(r.lineEnd, undefined);
  });

  it('should parse path with line range', async () => {
    const { parseMentionPath } = await load();
    const r = parseMentionPath('src/main.ts#L10-20');
    assert.strictEqual(r.filePath, 'src/main.ts');
    assert.strictEqual(r.lineStart, 10);
    assert.strictEqual(r.lineEnd, 20);
  });

  it('should parse path with single line', async () => {
    const { parseMentionPath } = await load();
    const r = parseMentionPath('src/main.ts#L42');
    assert.strictEqual(r.filePath, 'src/main.ts');
    assert.strictEqual(r.lineStart, 42);
    assert.strictEqual(r.lineEnd, undefined);
  });
});

// ── expandMentions 展开为带文件内容的提示词 ──────────────────────

describe('expandMentions', () => {
  let dir: string;

  beforeEach(() => {
    dir = tmpDir();
    fs.writeFileSync(path.join(dir, 'hello.txt'), 'Hello World\nLine 2\nLine 3\n');
    fs.writeFileSync(path.join(dir, 'code.ts'), 'const x = 1;\nexport default x;\n');
    fs.mkdirSync(path.join(dir, 'sub'));
    fs.writeFileSync(path.join(dir, 'sub', 'a.txt'), 'sub file a');
    fs.writeFileSync(path.join(dir, 'sub', 'b.txt'), 'sub file b');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('should expand single file mention', async () => {
    const { expandMentions } = await load();
    const r = expandMentions(`check @${path.join(dir, 'hello.txt')} please`, dir);
    assert.ok(r.expandedPrompt.includes('Hello World'));
    assert.strictEqual(r.attachedFiles.length, 1);
    assert.ok(r.attachedFiles[0].includes('hello.txt'));
  });

  it('should expand relative path', async () => {
    const { expandMentions } = await load();
    const r = expandMentions('check @hello.txt please', dir);
    assert.ok(r.expandedPrompt.includes('Hello World'));
    assert.strictEqual(r.attachedFiles.length, 1);
  });

  it('should expand directory listing', async () => {
    const { expandMentions } = await load();
    const r = expandMentions(`list @sub/`, dir);
    assert.ok(r.expandedPrompt.includes('a.txt'));
    assert.ok(r.expandedPrompt.includes('b.txt'));
    assert.strictEqual(r.attachedFiles.length, 1);
  });

  it('should handle nonexistent file gracefully', async () => {
    const { expandMentions } = await load();
    const r = expandMentions('check @nonexistent.ts', dir);
    assert.ok(r.expandedPrompt.includes('nonexistent.ts'));
    assert.ok(r.expandedPrompt.includes('[文件未找到') || r.expandedPrompt.includes('[not found'));
  });

  it('should expand line range', async () => {
    const { expandMentions } = await load();
    const r = expandMentions(`check @${path.join(dir, 'hello.txt')}#L2-3`, dir);
    assert.ok(r.expandedPrompt.includes('Line 2'));
    assert.ok(r.expandedPrompt.includes('Line 3'));
    // Should NOT include "Hello World" (line 1)
    assert.ok(!r.expandedPrompt.includes('Hello World'));
  });

  it('should expand multiple files', async () => {
    const { expandMentions } = await load();
    const r = expandMentions(`compare @hello.txt and @code.ts`, dir);
    assert.ok(r.expandedPrompt.includes('Hello World'));
    assert.ok(r.expandedPrompt.includes('const x = 1'));
    assert.strictEqual(r.attachedFiles.length, 2);
  });

  it('no mentions should return original prompt', async () => {
    const { expandMentions } = await load();
    const r = expandMentions('no mentions here', dir);
    assert.strictEqual(r.expandedPrompt, 'no mentions here');
    assert.strictEqual(r.attachedFiles.length, 0);
  });

  it('should handle quoted paths', async () => {
    // Create file with space in name
    fs.writeFileSync(path.join(dir, 'my file.txt'), 'spaced content');
    const { expandMentions } = await load();
    const r = expandMentions(`check @"my file.txt"`, dir);
    assert.ok(r.expandedPrompt.includes('spaced content'));
  });
});

// ── formatAttachment 格式化 ─────────────────────────────────────

describe('formatAttachment', () => {
  it('should wrap content with filename header', async () => {
    const { formatAttachment } = await load();
    const r = formatAttachment('src/main.ts', 'const x = 1;');
    assert.ok(r.includes('src/main.ts'));
    assert.ok(r.includes('const x = 1;'));
  });

  it('should use XML-style tags', async () => {
    const { formatAttachment } = await load();
    const r = formatAttachment('test.ts', 'code here');
    assert.ok(r.includes('<file'));
    assert.ok(r.includes('</file>'));
  });
});
