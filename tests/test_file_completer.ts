/**
 * 测试 @mention Tab 文件路径补全
 *
 * 对应 Claude Code REPL 中 @ 触发的文件路径自动补全
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

function tmpDir(): string {
  const d = path.join(os.tmpdir(), `tsclaude-compl-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function load() {
  return await import('../src/ui/file_completer.js');
}

describe('filePathCompleter', () => {
  let dir: string;

  beforeEach(() => {
    dir = tmpDir();
    fs.writeFileSync(path.join(dir, 'main.ts'), '');
    fs.writeFileSync(path.join(dir, 'index.ts'), '');
    fs.writeFileSync(path.join(dir, 'README.md'), '');
    fs.mkdirSync(path.join(dir, 'src'));
    fs.writeFileSync(path.join(dir, 'src', 'app.ts'), '');
    fs.writeFileSync(path.join(dir, 'src', 'utils.ts'), '');
    fs.mkdirSync(path.join(dir, 'src', 'tools'));
    fs.writeFileSync(path.join(dir, 'src', 'tools', 'read.ts'), '');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('should complete files in cwd when @ is typed alone', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check @', dir);
    assert.ok(completions.length > 0, 'should have completions');
    assert.ok(completions.some((c: string) => c.includes('main.ts')));
    assert.ok(completions.some((c: string) => c.includes('index.ts')));
  });

  it('should complete with partial filename', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check @ma', dir);
    assert.ok(completions.some((c: string) => c.includes('main.ts')));
    assert.ok(!completions.some((c: string) => c.includes('index.ts')));
  });

  it('should complete subdirectory files', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('read @src/', dir);
    assert.ok(completions.some((c: string) => c.includes('app.ts')));
    assert.ok(completions.some((c: string) => c.includes('utils.ts')));
    assert.ok(completions.some((c: string) => c.includes('tools/')));
  });

  it('should complete nested subdirectory files', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check @src/tools/', dir);
    assert.ok(completions.some((c: string) => c.includes('read.ts')));
  });

  it('should complete with partial subdir path', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check @src/a', dir);
    assert.ok(completions.some((c: string) => c.includes('app.ts')));
    assert.ok(!completions.some((c: string) => c.includes('utils.ts')));
  });

  it('should return empty for non-@ input', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check something', dir);
    assert.strictEqual(completions.length, 0);
  });

  it('should return empty for empty input', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('', dir);
    assert.strictEqual(completions.length, 0);
  });

  it('should handle nonexistent directory gracefully', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('@nonexistent/', dir);
    assert.strictEqual(completions.length, 0);
  });

  it('should append / to directory completions', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('check @sr', dir);
    assert.ok(completions.some((c: string) => c.endsWith('src/')));
  });

  it('should preserve text before @', async () => {
    const { filePathCompleter } = await load();
    const [completions] = filePathCompleter('compare @main.ts and @in', dir);
    // Should complete the last @mention
    assert.ok(completions.some((c: string) => c.includes('index.ts')));
  });
});

describe('extractLastMention', () => {
  it('should extract last @ mention from input', async () => {
    const { extractLastMention } = await load();
    assert.strictEqual(extractLastMention('check @src/main.ts'), 'src/main.ts');
    assert.strictEqual(extractLastMention('compare @a.ts and @b'), 'b');
    assert.strictEqual(extractLastMention('@'), '');
    assert.strictEqual(extractLastMention('no mention'), null);
  });
});
