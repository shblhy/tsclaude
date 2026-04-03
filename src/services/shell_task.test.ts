import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ShellTask } from './shell_task.js';

describe('ShellTask', () => {
  it('should execute shell command', async () => {
    const task = new ShellTask();
    const result = await task.run('echo "hello"');

    assert.ok(result.stdout.includes('hello'));
    assert.strictEqual(result.exitCode, 0);
  });

  it('should capture stderr', async () => {
    const task = new ShellTask();
    const result = await task.run('echo "error" >&2');

    assert.ok(result.stderr.includes('error'));
  });

  it('should handle command failure', async () => {
    const task = new ShellTask();
    const result = await task.run('exit 1');

    assert.strictEqual(result.exitCode, 1);
  });

  it('should support timeout', async () => {
    const task = new ShellTask({ timeout: 100 });

    try {
      await task.run('sleep 1');
      assert.fail('Should timeout');
    } catch (e: any) {
      assert.ok(e.message.includes('timeout'));
    }
  });

  it('should support cancellation', async () => {
    const task = new ShellTask();
    const controller = new AbortController();

    setTimeout(() => controller.abort(), 50);

    try {
      await task.run('sleep 1', { signal: controller.signal });
      assert.fail('Should be cancelled');
    } catch (e: any) {
      assert.ok(e.message.includes('abort'));
    }
  });
});
