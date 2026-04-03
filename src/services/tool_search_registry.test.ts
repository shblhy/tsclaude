import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolSearchRegistry, scoreToolMatch } from './tool_search_registry.js';

const mkEntry = (name: string, searchHint: string, description: string, isDeferred = false) =>
  ({ name, searchHint, description, isDeferred });

describe('scoreToolMatch', () => {
  it('returns 0 for empty query', () => {
    const entry = mkEntry('Bash', 'execute shell commands', 'Run shell commands');
    assert.equal(scoreToolMatch('', entry), 0);
  });

  it('returns higher score for matching hint', () => {
    const entry = mkEntry('Bash', 'execute shell commands scripts', 'Run shell commands in terminal');
    const score = scoreToolMatch('execute shell', entry);
    assert.ok(score > 0);
  });

  it('returns 0 for completely unrelated query', () => {
    const entry = mkEntry('Bash', 'execute shell commands', 'Run shell commands');
    const score = scoreToolMatch('jupyter notebook cells', entry);
    assert.equal(score, 0);
  });

  it('exact match returns higher score than partial', () => {
    const entry = mkEntry('Read', 'read view file contents from disk', 'Read files');
    const exact = scoreToolMatch('read view file contents', entry);
    const partial = scoreToolMatch('file', entry);
    assert.ok(exact > partial);
  });
});

describe('ToolSearchRegistry', () => {
  describe('register / size', () => {
    it('size is 0 for empty registry', () => {
      const reg = new ToolSearchRegistry();
      assert.equal(reg.size, 0);
    });

    it('size increments on register', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash tool'));
      assert.equal(reg.size, 1);
    });

    it('register is idempotent for same name', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash tool'));
      reg.register(mkEntry('Bash', 'execute shell', 'Updated Bash'));
      assert.equal(reg.size, 1);
    });
  });

  describe('unregister', () => {
    it('decrements size', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash tool'));
      reg.unregister('Bash');
      assert.equal(reg.size, 0);
    });

    it('unregister non-existent is no-op', () => {
      const reg = new ToolSearchRegistry();
      reg.unregister('NonExistent');
      assert.equal(reg.size, 0);
    });
  });

  describe('search', () => {
    it('returns empty for empty query', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell commands', 'Run commands'));
      assert.deepEqual(reg.search(''), []);
    });

    it('returns matching tools', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell commands scripts terminal', 'Run shell commands'));
      reg.register(mkEntry('Read', 'read view file contents from disk', 'Read file contents'));
      const results = reg.search('execute shell');
      const names = results.map(r => r.name);
      assert.ok(names.includes('Bash'));
    });

    it('results include score field', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell commands', 'Run commands'));
      const results = reg.search('execute shell');
      assert.ok(results.length > 0);
      assert.equal(typeof results[0]!.score, 'number');
    });

    it('results sorted by score descending', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell commands terminal', 'Run shell'));
      reg.register(mkEntry('Read', 'read view file contents from disk', 'Read file'));
      reg.register(mkEntry('Grep', 'search file content regex pattern', 'Search content'));
      const results = reg.search('execute shell commands');
      for (let i = 1; i < results.length; i++) {
        assert.ok(results[i - 1]!.score >= results[i]!.score);
      }
    });

    it('respects topK option', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('A', 'execute shell commands', 'A'));
      reg.register(mkEntry('B', 'execute run commands', 'B'));
      reg.register(mkEntry('C', 'execute task commands', 'C'));
      const results = reg.search('execute commands', { topK: 2 });
      assert.ok(results.length <= 2);
    });

    it('excludes deferred when includeDeferred=false', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('WebFetch', 'fetch url webpage content', 'Fetch URL', true));
      reg.register(mkEntry('Bash', 'execute shell commands', 'Run shell', false));
      const results = reg.search('fetch url', { includeDeferred: false });
      assert.ok(!results.some(r => r.name === 'WebFetch'));
    });

    it('includes deferred by default', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('WebFetch', 'fetch url webpage content extract', 'Fetch URL', true));
      const results = reg.search('fetch url webpage');
      assert.ok(results.some(r => r.name === 'WebFetch'));
    });

    it('respects minScore threshold', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell commands', 'Run shell'));
      const results = reg.search('execute shell', { minScore: 0.99 });
      assert.ok(results.every(r => r.score > 0.99));
    });
  });

  describe('getActiveTools / getDeferredTools / getAllTools', () => {
    it('getActiveTools returns only non-deferred', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash', false));
      reg.register(mkEntry('WebFetch', 'fetch url', 'WebFetch', true));
      const active = reg.getActiveTools();
      assert.ok(active.every(t => !t.isDeferred));
      assert.ok(active.some(t => t.name === 'Bash'));
    });

    it('getDeferredTools returns only deferred', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash', false));
      reg.register(mkEntry('WebFetch', 'fetch url', 'WebFetch', true));
      const deferred = reg.getDeferredTools();
      assert.ok(deferred.every(t => t.isDeferred));
      assert.ok(deferred.some(t => t.name === 'WebFetch'));
    });

    it('getAllTools returns all registered tools', () => {
      const reg = new ToolSearchRegistry();
      reg.register(mkEntry('Bash', 'execute shell', 'Bash', false));
      reg.register(mkEntry('WebFetch', 'fetch url', 'WebFetch', true));
      assert.equal(reg.getAllTools().length, 2);
    });
  });
});
