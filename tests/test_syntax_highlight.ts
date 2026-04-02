import * as assert from 'node:assert';
import { describe, it } from 'node:test';

function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;]*m/g, '');
}
function hasAnsi(s: string): boolean {
  return /\x1b\[/.test(s);
}

async function load() {
  return await import('../src/ui/syntax_highlight.js');
}

describe('highlightLine - TypeScript', () => {
  it('should highlight keywords', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const x = 42;', 'typescript');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'const x = 42;');
  });
  it('should highlight strings', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const s = "hello";', 'typescript');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'const s = "hello";');
  });
  it('should highlight comments', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('// this is a comment', 'typescript');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), '// this is a comment');
  });
  it('should highlight numbers', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const n = 3.14;', 'typescript');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'const n = 3.14;');
  });
  it('empty line returns empty', async () => {
    const { highlightLine } = await load();
    assert.strictEqual(highlightLine('', 'typescript'), '');
  });
  it('template string preserves text', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const t = `hello ${name}`;', 'typescript');
    assert.strictEqual(stripAnsi(r), 'const t = `hello ${name}`;');
  });
  it('inline comment', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const x = 1; // note', 'typescript');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'const x = 1; // note');
  });
  it('plain identifiers no keyword color', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('myFunction(arg);', 'typescript');
    assert.ok(!r.includes('\x1b[0;34m'));
  });
});

describe('highlightLine - Python', () => {
  it('should highlight def', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('def foo(x):', 'python');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'def foo(x):');
  });
  it('should highlight # comment', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('# comment', 'python')));
  });
  it('should highlight True/False/None', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('x = True', 'python')));
  });
});

describe('highlightLine - Bash', () => {
  it('should highlight if/then', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('if [ -f file ]; then', 'bash');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'if [ -f file ]; then');
  });
  it('should highlight $VAR', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('echo $HOME', 'bash');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'echo $HOME');
  });
  it('should highlight # comment', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('# install deps', 'bash')));
  });
});

describe('highlightLine - JSON', () => {
  it('should highlight key and string value', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('  "name": "tsclaude",', 'json');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), '  "name": "tsclaude",');
  });
  it('should highlight true/false/null', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('  "active": true,', 'json');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), '  "active": true,');
  });
  it('should highlight numbers', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('  "count": 42', 'json');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), '  "count": 42');
  });
});

describe('highlightLine - Go', () => {
  it('should highlight func', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('func main() {', 'go');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'func main() {');
  });
  it('should highlight // comment', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('// package entry', 'go')));
  });
});

describe('Language aliases', () => {
  it('ts -> typescript', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('const x = 1;', 'ts')));
  });
  it('py -> python', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('def f(): pass', 'py')));
  });
  it('sh -> bash', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('echo hello', 'sh')));
  });
  it('js -> javascript', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('var x = 1;', 'js')));
  });
  it('jsx/tsx', async () => {
    const { highlightLine } = await load();
    assert.ok(hasAnsi(highlightLine('const C = () => null;', 'jsx')));
    assert.ok(hasAnsi(highlightLine('const C = () => null;', 'tsx')));
  });
  it('unknown lang uses generic', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('x = 42', 'rust');
    assert.ok(hasAnsi(r));
    assert.strictEqual(stripAnsi(r), 'x = 42');
  });
});

describe('highlightCodeBlock', () => {
  it('should highlight each line', async () => {
    const { highlightCodeBlock } = await load();
    const r = highlightCodeBlock('const x = 1;\nconst y = "hi";\n// done', 'typescript');
    const lines = r.split('\n');
    assert.strictEqual(lines.length, 3);
    for (const l of lines) assert.ok(hasAnsi(l));
  });
  it('empty returns empty', async () => {
    const { highlightCodeBlock } = await load();
    assert.strictEqual(highlightCodeBlock('', 'ts'), '');
  });
});

describe('StreamingHighlighter', () => {
  it('should detect and highlight code blocks', async () => {
    const { StreamingHighlighter } = await load();
    const sh = new StreamingHighlighter();
    const r0 = sh.process('Here is code:\n');
    sh.process('```typescript\n');
    const r2 = sh.process('const x = 42;\n');
    sh.process('```\n');
    const r4 = sh.process('Done.\n');
    assert.ok(!hasAnsi(r0));
    assert.ok(hasAnsi(r2));
    assert.strictEqual(stripAnsi(r4).trim(), 'Done.');
  });
  it('should track current language', async () => {
    const { StreamingHighlighter } = await load();
    const sh = new StreamingHighlighter();
    sh.process('```json\n');
    assert.strictEqual(sh.currentLanguage, 'json');
    sh.process('{"a": 1}\n```\n');
    assert.strictEqual(sh.currentLanguage, '');
  });
  it('non-code passes through', async () => {
    const { StreamingHighlighter } = await load();
    const sh = new StreamingHighlighter();
    assert.strictEqual(sh.process('Hello world\n'), 'Hello world\n');
  });
  it('multiple code blocks', async () => {
    const { StreamingHighlighter } = await load();
    const sh = new StreamingHighlighter();
    sh.process('```typescript\nconst a = 1;\n```\n');
    const r = sh.process('```python\ndef b():\n  pass\n```\n');
    assert.ok(hasAnsi(r));
  });
});

describe('ANSI integrity', () => {
  it('resets match color starts', async () => {
    const { highlightLine } = await load();
    const r = highlightLine('const x = "hello"; // comment', 'typescript');
    const starts = (r.match(/\x1b\[\d+(?:;\d+)*m/g) || []).filter(m => m !== '\x1b[0m');
    const resets = (r.match(/\x1b\[0m/g) || []);
    assert.ok(resets.length >= starts.length);
  });
  it('stripAnsi restores original', async () => {
    const { highlightLine } = await load();
    const orig = 'async function fetchData(url: string): Promise<Response> {';
    assert.strictEqual(stripAnsi(highlightLine(orig, 'typescript')), orig);
  });
});
