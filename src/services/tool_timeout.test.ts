import { describe, it, expect } from 'bun:test';
import { ToolTimeout } from './tool_timeout.js';

describe('ToolTimeout', () => {
  it('should execute function within timeout', async () => {
    const timeout = new ToolTimeout(1000);
    const result = await timeout.execute(async () => 'success');
    expect(result).toBe('success');
  });

  it('should throw on timeout', async () => {
    const timeout = new ToolTimeout(100);
    const promise = timeout.execute(async () => {
      await new Promise(r => setTimeout(r, 500));
      return 'late';
    });
    await expect(promise).rejects.toThrow('timeout');
  });

  it('should use custom timeout per call', async () => {
    const timeout = new ToolTimeout(1000);
    const promise = timeout.execute(
      async () => {
        await new Promise(r => setTimeout(r, 200));
        return 'done';
      },
      50
    );
    await expect(promise).rejects.toThrow('timeout');
  });
});
