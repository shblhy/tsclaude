import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LspSymbolResolver } from './lsp_symbol_resolver.js';

describe('LspSymbolResolver', () => {
  describe('parseSymbol', () => {
    it('parses function symbol', () => {
      const r = new LspSymbolResolver();
      const sym = r.parseSymbol('function:myFunc:src/foo.ts:10');
      assert.equal(sym.kind, 'function');
      assert.equal(sym.name, 'myFunc');
      assert.equal(sym.file, 'src/foo.ts');
      assert.equal(sym.line, 10);
    });

    it('parses class symbol', () => {
      const r = new LspSymbolResolver();
      const sym = r.parseSymbol('class:MyClass:src/bar.ts:5');
      assert.equal(sym.kind, 'class');
      assert.equal(sym.name, 'MyClass');
    });

    it('parses variable symbol', () => {
      const r = new LspSymbolResolver();
      const sym = r.parseSymbol('variable:myVar:src/baz.ts:20');
      assert.equal(sym.kind, 'variable');
    });

    it('returns null for invalid format', () => {
      const r = new LspSymbolResolver();
      assert.equal(r.parseSymbol('invalid'), null);
    });
  });

  describe('formatLocation', () => {
    it('formats file and line', () => {
      const r = new LspSymbolResolver();
      const loc = r.formatLocation('src/foo.ts', 10, 5);
      assert.equal(loc, 'src/foo.ts:10:5');
    });

    it('formats without column', () => {
      const r = new LspSymbolResolver();
      const loc = r.formatLocation('src/foo.ts', 10);
      assert.equal(loc, 'src/foo.ts:10');
    });
  });

  describe('isSymbolKind', () => {
    it('recognizes function', () => {
      const r = new LspSymbolResolver();
      assert.ok(r.isSymbolKind('function'));
    });

    it('recognizes class', () => {
      const r = new LspSymbolResolver();
      assert.ok(r.isSymbolKind('class'));
    });

    it('recognizes method', () => {
      const r = new LspSymbolResolver();
      assert.ok(r.isSymbolKind('method'));
    });

    it('rejects unknown kind', () => {
      const r = new LspSymbolResolver();
      assert.ok(!r.isSymbolKind('unknown'));
    });
  });

  describe('extractSymbolsFromText', () => {
    it('extracts function declarations', () => {
      const r = new LspSymbolResolver();
      const text = 'function foo() {}\nfunction bar() {}';
      const syms = r.extractSymbolsFromText(text);
      assert.ok(syms.some(s => s.name === 'foo'));
      assert.ok(syms.some(s => s.name === 'bar'));
    });

    it('extracts class declarations', () => {
      const r = new LspSymbolResolver();
      const text = 'class MyClass {}';
      const syms = r.extractSymbolsFromText(text);
      assert.ok(syms.some(s => s.name === 'MyClass' && s.kind === 'class'));
    });

    it('returns empty for plain text', () => {
      const r = new LspSymbolResolver();
      const syms = r.extractSymbolsFromText('hello world');
      assert.equal(syms.length, 0);
    });
  });

  describe('resolveReference', () => {
    it('finds registered symbol', () => {
      const r = new LspSymbolResolver();
      r.register({ kind: 'function', name: 'myFunc', file: 'src/a.ts', line: 1 });
      const result = r.resolveReference('myFunc');
      assert.ok(result !== null);
      assert.equal(result!.name, 'myFunc');
    });

    it('returns null for unregistered', () => {
      const r = new LspSymbolResolver();
      assert.equal(r.resolveReference('unknown'), null);
    });
  });

  describe('getStats', () => {
    it('starts with zero', () => {
      const r = new LspSymbolResolver();
      const s = r.getStats();
      assert.equal(s.total, 0);
      assert.equal(s.functions, 0);
      assert.equal(s.classes, 0);
    });

    it('counts registered symbols', () => {
      const r = new LspSymbolResolver();
      r.register({ kind: 'function', name: 'f1', file: 'a.ts', line: 1 });
      r.register({ kind: 'class', name: 'C1', file: 'b.ts', line: 1 });
      const s = r.getStats();
      assert.equal(s.total, 2);
      assert.equal(s.functions, 1);
      assert.equal(s.classes, 1);
    });
  });
});
