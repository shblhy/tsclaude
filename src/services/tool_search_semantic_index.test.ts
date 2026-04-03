/**
 * TDD 测试：ToolSearchSemanticIndex
 *
 * 对应 Claude Code 的 ToolSearch + searchHint 延迟加载机制：
 * 通过关键词/语义匹配快速定位相关工具，支持工具延迟注册，
 * 避免启动时加载所有工具定义。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolSearchSemanticIndex, type ToolEntry } from './tool_search_semantic_index.js';

const makeTool = (name: string, hint: string, tags: string[] = []): ToolEntry => ({
  name,
  searchHint: hint,
  tags,
});

describe('ToolSearchSemanticIndex', () => {
  // ── register & search ─────────────────────────────────────────────────────────

  it('finds tool by exact name match', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'read file contents'));
    const results = idx.search('Read');
    assert.ok(results.some(r => r.name === 'Read'));
  });

  it('finds tool by partial name match (case-insensitive)', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('WebFetch', 'fetch URL content from web'));
    const results = idx.search('web');
    assert.ok(results.some(r => r.name === 'WebFetch'));
  });

  it('finds tool by searchHint keyword', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Agent', 'delegate work to a subagent'));
    const results = idx.search('subagent');
    assert.ok(results.some(r => r.name === 'Agent'));
  });

  it('finds tools by tag', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'read file contents', ['filesystem', 'readonly']));
    idx.register(makeTool('Write', 'write file', ['filesystem', 'write']));
    const results = idx.search('filesystem');
    assert.equal(results.length, 2);
  });

  // ── no results ────────────────────────────────────────────────────────────────

  it('returns empty array for no match', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'read file'));
    const results = idx.search('nonexistent_xyz');
    assert.deepEqual(results, []);
  });

  // ── deduplication ─────────────────────────────────────────────────────────────

  it('each tool appears at most once in results', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Bash', 'run bash shell command', ['shell', 'command']));
    // 'bash' matches name AND searchHint AND tag
    const results = idx.search('bash');
    const names = results.map(r => r.name);
    const unique = new Set(names);
    assert.equal(unique.size, names.length);
  });

  // ── multiple matches ──────────────────────────────────────────────────────────

  it('returns multiple tools for broad query', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'read file contents', ['file']));
    idx.register(makeTool('Write', 'write file contents', ['file']));
    idx.register(makeTool('Edit', 'edit file in-place', ['file']));
    const results = idx.search('file');
    assert.ok(results.length >= 3);
  });

  // ── size ──────────────────────────────────────────────────────────────────────

  it('size returns number of registered tools', () => {
    const idx = new ToolSearchSemanticIndex();
    assert.equal(idx.size(), 0);
    idx.register(makeTool('Read', 'read'));
    idx.register(makeTool('Write', 'write'));
    assert.equal(idx.size(), 2);
  });

  // ── overwrite ─────────────────────────────────────────────────────────────────

  it('re-registering same name updates the entry', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'old hint'));
    idx.register(makeTool('Read', 'new enhanced hint', ['updated']));
    const results = idx.search('enhanced');
    assert.ok(results.some(r => r.name === 'Read'));
    assert.equal(idx.size(), 1);
  });

  // ── clear ─────────────────────────────────────────────────────────────────────

  it('clear removes all entries', () => {
    const idx = new ToolSearchSemanticIndex();
    idx.register(makeTool('Read', 'read'));
    idx.clear();
    assert.equal(idx.size(), 0);
    assert.deepEqual(idx.search('read'), []);
  });
});
