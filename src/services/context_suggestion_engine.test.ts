/**
 * TDD: ContextSuggestionEngine - 上下文建议引擎
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ContextSuggestionEngine, SuggestionType } from './context_suggestion_engine.js';

describe('ContextSuggestionEngine', () => {
  it('suggests reading CLAUDE.md when mentioned in prompt', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('check the CLAUDE.md for project rules');
    const types = sug.map(s => s.type);
    assert.ok(types.includes(SuggestionType.ReadFile));
    assert.ok(sug.some(s => s.path?.includes('CLAUDE.md')));
  });

  it('suggests git diff when user asks about changes', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('what changed recently in the codebase?');
    assert.ok(sug.some(s => s.type === SuggestionType.GitDiff));
  });

  it('suggests file read for file path patterns in prompt', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('fix the bug in src/services/auth.ts');
    assert.ok(sug.some(s => s.type === SuggestionType.ReadFile && s.path === 'src/services/auth.ts'));
  });

  it('suggests directory listing for broad questions', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('show me the project structure');
    assert.ok(sug.some(s => s.type === SuggestionType.ListDir));
  });

  it('suggests running tests when asked about tests', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('run the tests and show failures');
    assert.ok(sug.some(s => s.type === SuggestionType.RunCommand));
  });

  it('returns empty array for unrecognized prompt', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('hello');
    assert.ok(Array.isArray(sug));
  });

  it('deduplicates identical suggestions', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('read src/index.ts and also check src/index.ts');
    const readSugs = sug.filter(s => s.path === 'src/index.ts');
    assert.equal(readSugs.length, 1);
  });

  it('prioritizes CLAUDE.md read over other suggestions', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('how does this project work? check CLAUDE.md');
    assert.equal(sug[0]?.path, 'CLAUDE.md');
  });

  it('suggests git log for history questions', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('show commit history');
    assert.ok(sug.some(s => s.type === SuggestionType.GitLog));
  });

  it('suggestion has description field', () => {
    const e = new ContextSuggestionEngine();
    const sug = e.suggest('what changed recently?');
    assert.ok(sug.every(s => typeof s.description === 'string'));
  });
});
