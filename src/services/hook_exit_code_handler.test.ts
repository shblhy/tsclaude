import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HookExitCodeHandler } from './hook_exit_code_handler.js';

describe('HookExitCodeHandler', () => {
  describe('interpret', () => {
    it('returns success for exit code 0', () => {
      const h = new HookExitCodeHandler();
      assert.equal(h.interpret(0), 'success');
    });

    it('returns block for exit code 1', () => {
      const h = new HookExitCodeHandler();
      assert.equal(h.interpret(1), 'block');
    });

    it('returns error for exit code 2', () => {
      const h = new HookExitCodeHandler();
      assert.equal(h.interpret(2), 'error');
    });

    it('returns unknown for other codes', () => {
      const h = new HookExitCodeHandler();
      assert.equal(h.interpret(99), 'unknown');
    });
  });

  describe('shouldBlock', () => {
    it('blocks on exit code 1', () => {
      const h = new HookExitCodeHandler();
      assert.ok(h.shouldBlock(1));
    });

    it('does not block on exit code 0', () => {
      const h = new HookExitCodeHandler();
      assert.ok(!h.shouldBlock(0));
    });

    it('does not block on exit code 2', () => {
      const h = new HookExitCodeHandler();
      assert.ok(!h.shouldBlock(2));
    });
  });

  describe('isError', () => {
    it('returns true for exit code 2', () => {
      const h = new HookExitCodeHandler();
      assert.ok(h.isError(2));
    });

    it('returns false for exit code 0', () => {
      const h = new HookExitCodeHandler();
      assert.ok(!h.isError(0));
    });

    it('returns false for exit code 1', () => {
      const h = new HookExitCodeHandler();
      assert.ok(!h.isError(1));
    });
  });

  describe('buildResult', () => {
    it('builds success result', () => {
      const h = new HookExitCodeHandler();
      const r = h.buildResult(0, 'all good', '');
      assert.equal(r.status, 'success');
      assert.equal(r.stdout, 'all good');
      assert.ok(!r.blocked);
    });

    it('builds blocked result', () => {
      const h = new HookExitCodeHandler();
      const r = h.buildResult(1, '', 'blocked reason');
      assert.equal(r.status, 'block');
      assert.ok(r.blocked);
    });

    it('builds error result', () => {
      const h = new HookExitCodeHandler();
      const r = h.buildResult(2, '', 'error message');
      assert.equal(r.status, 'error');
      assert.ok(!r.blocked);
    });
  });

  describe('formatExitCode', () => {
    it('formats exit code with meaning', () => {
      const h = new HookExitCodeHandler();
      assert.equal(h.formatExitCode(0), 'exit(0): success');
      assert.equal(h.formatExitCode(1), 'exit(1): block');
      assert.equal(h.formatExitCode(2), 'exit(2): error');
    });
  });
});
