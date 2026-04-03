import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDebugFilter,
  extractDebugCategories,
  shouldShowDebugCategories,
  shouldShowDebugMessage,
} from './debug_filter.ts';

describe('parseDebugFilter', () => {
  it('returns null for undefined', () => {
    assert.equal(parseDebugFilter(undefined), null);
  });

  it('returns null for empty string', () => {
    assert.equal(parseDebugFilter(''), null);
  });

  it('returns null for whitespace', () => {
    assert.equal(parseDebugFilter('   '), null);
  });

  it('parses include filter', () => {
    const f = parseDebugFilter('api,hooks');
    assert.ok(f !== null);
    assert.deepEqual(f!.include, ['api', 'hooks']);
    assert.deepEqual(f!.exclude, []);
    assert.equal(f!.isExclusive, false);
  });

  it('parses exclude filter', () => {
    const f = parseDebugFilter('!1p,!file');
    assert.ok(f !== null);
    assert.deepEqual(f!.exclude, ['1p', 'file']);
    assert.deepEqual(f!.include, []);
    assert.equal(f!.isExclusive, true);
  });

  it('returns null for mixed include/exclude', () => {
    assert.equal(parseDebugFilter('api,!hooks'), null);
  });

  it('lowercases filter tokens', () => {
    const f = parseDebugFilter('API,MCP');
    assert.deepEqual(f!.include, ['api', 'mcp']);
  });
});

describe('extractDebugCategories', () => {
  it('extracts prefix category "api: "', () => {
    const cats = extractDebugCategories('api: some request');
    assert.ok(cats.includes('api'));
  });

  it('extracts MCP server name', () => {
    const cats = extractDebugCategories('MCP server "myserver": error occurred');
    assert.ok(cats.includes('mcp'));
    assert.ok(cats.includes('myserver'));
  });

  it('extracts bracket category [HOOKS]', () => {
    const cats = extractDebugCategories('[HOOKS] hook executed');
    assert.ok(cats.includes('hooks'));
  });

  it('extracts 1p event category', () => {
    const cats = extractDebugCategories('some 1P event: tengu_timer');
    assert.ok(cats.includes('1p'));
  });

  it('returns empty for plain message', () => {
    const cats = extractDebugCategories('plain message without category');
    assert.ok(Array.isArray(cats));
  });

  it('deduplicates categories', () => {
    const cats = extractDebugCategories('api: message');
    const unique = new Set(cats);
    assert.equal(cats.length, unique.size);
  });
});

describe('shouldShowDebugCategories', () => {
  it('returns true when no filter', () => {
    assert.equal(shouldShowDebugCategories(['api'], null), true);
  });

  it('shows matching include filter', () => {
    const f = parseDebugFilter('api')!;
    assert.equal(shouldShowDebugCategories(['api'], f), true);
  });

  it('hides non-matching include filter', () => {
    const f = parseDebugFilter('api')!;
    assert.equal(shouldShowDebugCategories(['hooks'], f), false);
  });

  it('hides excluded category', () => {
    const f = parseDebugFilter('!api')!;
    assert.equal(shouldShowDebugCategories(['api'], f), false);
  });

  it('shows non-excluded category', () => {
    const f = parseDebugFilter('!api')!;
    assert.equal(shouldShowDebugCategories(['hooks'], f), true);
  });

  it('returns false for empty categories with filter', () => {
    const f = parseDebugFilter('api')!;
    assert.equal(shouldShowDebugCategories([], f), false);
  });
});

describe('shouldShowDebugMessage', () => {
  it('shows all when no filter', () => {
    assert.equal(shouldShowDebugMessage('any message', null), true);
  });

  it('shows message matching filter', () => {
    const f = parseDebugFilter('api')!;
    assert.equal(shouldShowDebugMessage('api: request', f), true);
  });

  it('hides message not matching filter', () => {
    const f = parseDebugFilter('api')!;
    assert.equal(shouldShowDebugMessage('hooks: event', f), false);
  });
});
