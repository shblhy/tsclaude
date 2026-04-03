import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolSandbox } from './tool_sandbox.js';

describe('ToolSandbox', () => {
  describe('successful execution', () => {
    it('returns content from sync tool', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'hello world', isError: false }));
      assert.equal(result.content, 'hello world');
    });

    it('isError false for successful sync tool', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'ok', isError: false }));
      assert.equal(result.isError, false);
    });

    it('returns content from async tool', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(async () => {
        return { content: 'async result', isError: false };
      });
      assert.equal(result.content, 'async result');
    });

    it('passes through isError true from tool', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'error msg', isError: true }));
      assert.equal(result.isError, true);
      assert.equal(result.content, 'error msg');
    });

    it('timedOut false for normal execution', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'ok', isError: false }));
      assert.equal(result.timedOut, false);
    });

    it('truncated false for small output', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'small', isError: false }));
      assert.equal(result.truncated, false);
    });

    it('durationMs is a number', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => ({ content: 'ok', isError: false }));
      assert.equal(typeof result.durationMs, 'number');
      assert.ok(result.durationMs >= 0);
    });
  });

  describe('error handling', () => {
    it('catches thrown errors', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => {
        throw new Error('something broke');
      });
      assert.equal(result.isError, true);
      assert.ok(result.content.includes('something broke'));
    });

    it('catches async thrown errors', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(async () => {
        throw new Error('async error');
      });
      assert.equal(result.isError, true);
      assert.ok(result.content.includes('async error'));
    });

    it('timedOut false on regular error', async () => {
      const sandbox = new ToolSandbox();
      const result = await sandbox.execute(() => {
        throw new Error('regular error');
      });
      assert.equal(result.timedOut, false);
    });
  });

  describe('timeout', () => {
    it('times out slow tool', async () => {
      const sandbox = new ToolSandbox({ timeoutMs: 50 });
      const result = await sandbox.execute(() => new Promise(resolve => setTimeout(() => resolve({ content: 'late', isError: false }), 200)));
      assert.equal(result.timedOut, true);
      assert.equal(result.isError, true);
    });

    it('timeout content mentions timeout duration', async () => {
      const sandbox = new ToolSandbox({ timeoutMs: 50 });
      const result = await sandbox.execute(() => new Promise(resolve => setTimeout(() => resolve({ content: 'late', isError: false }), 200)));
      assert.ok(result.content.includes('50'));
    });
  });

  describe('output truncation', () => {
    it('truncates output exceeding maxOutputChars', async () => {
      const sandbox = new ToolSandbox({ maxOutputChars: 10 });
      const bigOutput = 'x'.repeat(100);
      const result = await sandbox.execute(() => ({ content: bigOutput, isError: false }));
      assert.equal(result.truncated, true);
      assert.ok(result.content.length > 10); // includes truncation message
      assert.ok(result.content.startsWith('xxxxxxxxxx'));
    });

    it('truncated false when output within limit', async () => {
      const sandbox = new ToolSandbox({ maxOutputChars: 1000 });
      const result = await sandbox.execute(() => ({ content: 'small output', isError: false }));
      assert.equal(result.truncated, false);
    });

    it('truncation message mentions original length', async () => {
      const sandbox = new ToolSandbox({ maxOutputChars: 5 });
      const result = await sandbox.execute(() => ({ content: 'x'.repeat(50), isError: false }));
      assert.ok(result.content.includes('50'));
    });
  });

  describe('custom options', () => {
    it('respects custom timeoutMs', async () => {
      const sandbox = new ToolSandbox({ timeoutMs: 10 });
      const result = await sandbox.execute(() => new Promise(resolve => setTimeout(() => resolve({ content: 'ok', isError: false }), 100)));
      assert.equal(result.timedOut, true);
    });

    it('uses default timeout when not specified', async () => {
      const sandbox = new ToolSandbox();
      // Should complete fine since it's fast
      const result = await sandbox.execute(() => ({ content: 'fast', isError: false }));
      assert.equal(result.timedOut, false);
    });
  });
});
