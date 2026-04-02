/**
 * 测试 heredoc 多行输入处理器
 *
 * 支持在 REPL 中使用 <<EOF 风格的多行输入
 */
import * as assert from 'node:assert';
import { describe, it } from 'node:test';

async function load() {
  return await import('../src/ui/multiline_input.js');
}

// ── detectHeredoc ───────────────────────────────────────────────

describe('detectHeredoc', () => {
  it('should detect <<EOF at end of line', async () => {
    const { detectHeredoc } = await load();
    const result = detectHeredoc('explain this <<EOF');
    assert.ok(result);
    assert.strictEqual(result!.delimiter, 'EOF');
    assert.strictEqual(result!.prefix, 'explain this ');
  });

  it('should detect <<END', async () => {
    const { detectHeredoc } = await load();
    const result = detectHeredoc('code <<END');
    assert.ok(result);
    assert.strictEqual(result!.delimiter, 'END');
  });

  it('should detect <<DONE', async () => {
    const { detectHeredoc } = await load();
    const result = detectHeredoc('<<DONE');
    assert.ok(result);
    assert.strictEqual(result!.delimiter, 'DONE');
    assert.strictEqual(result!.prefix, '');
  });

  it('should detect custom delimiter', async () => {
    const { detectHeredoc } = await load();
    const result = detectHeredoc('fix this <<MYDELIM');
    assert.ok(result);
    assert.strictEqual(result!.delimiter, 'MYDELIM');
  });

  it('should not detect << without valid delimiter', async () => {
    const { detectHeredoc } = await load();
    assert.strictEqual(detectHeredoc('some << text'), null);
  });

  it('should not detect << in middle of text', async () => {
    const { detectHeredoc } = await load();
    assert.strictEqual(detectHeredoc('a << b >> c'), null);
  });

  it('should not detect single <', async () => {
    const { detectHeredoc } = await load();
    assert.strictEqual(detectHeredoc('explain <this>'), null);
  });

  it('should return null for normal input', async () => {
    const { detectHeredoc } = await load();
    assert.strictEqual(detectHeredoc('just normal text'), null);
    assert.strictEqual(detectHeredoc(''), null);
  });
});

// ── MultilineCollector ──────────────────────────────────────────

describe('MultilineCollector', () => {
  it('should collect lines until delimiter', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('EOF', 'prompt: ');

    assert.strictEqual(collector.isComplete(), false);
    collector.addLine('line 1');
    assert.strictEqual(collector.isComplete(), false);
    collector.addLine('line 2');
    assert.strictEqual(collector.isComplete(), false);
    collector.addLine('EOF');
    assert.strictEqual(collector.isComplete(), true);

    const result = collector.getResult();
    assert.strictEqual(result, 'prompt: line 1\nline 2');
  });

  it('should handle empty body', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('EOF', '');
    collector.addLine('EOF');
    assert.strictEqual(collector.isComplete(), true);
    assert.strictEqual(collector.getResult(), '');
  });

  it('should preserve blank lines in body', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('END', '');
    collector.addLine('a');
    collector.addLine('');
    collector.addLine('b');
    collector.addLine('END');

    assert.strictEqual(collector.getResult(), 'a\n\nb');
  });

  it('should not match delimiter as substring', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('EOF', '');
    collector.addLine('this is not EOF yet');
    assert.strictEqual(collector.isComplete(), false);
    collector.addLine('EOF');
    assert.strictEqual(collector.isComplete(), true);
  });

  it('should handle prefix with trailing content', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('EOF', 'fix this code: ');
    collector.addLine('function foo() {');
    collector.addLine('  return 42;');
    collector.addLine('}');
    collector.addLine('EOF');

    const result = collector.getResult();
    assert.ok(result.startsWith('fix this code: '));
    assert.ok(result.includes('function foo()'));
    assert.ok(result.includes('return 42'));
  });

  it('should return line count', async () => {
    const { MultilineCollector } = await load();
    const collector = new MultilineCollector('EOF', '');
    collector.addLine('a');
    collector.addLine('b');
    collector.addLine('c');
    assert.strictEqual(collector.lineCount(), 3);
    collector.addLine('EOF');
    assert.strictEqual(collector.lineCount(), 3);
  });
});
