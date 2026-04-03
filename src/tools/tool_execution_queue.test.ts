/**
 * ToolExecutionQueue 测试
 *
 * 测试工具执行队列
 */

import { ToolExecutionQueue } from './tool_execution_queue';

describe('ToolExecutionQueue', () => {
  it('should create queue', () => {
    const queue = new ToolExecutionQueue();
    expect(queue.size()).toBe(0);
  });

  it('should enqueue tool call', () => {
    const queue = new ToolExecutionQueue();
    queue.enqueue({
      id: 'tool_1',
      name: 'read_file',
      input: { path: '/test.txt' },
    });

    expect(queue.size()).toBe(1);
  });

  it('should dequeue tool call', () => {
    const queue = new ToolExecutionQueue();
    queue.enqueue({
      id: 'tool_1',
      name: 'read_file',
      input: { path: '/test.txt' },
    });

    const call = queue.dequeue();

    expect(call?.id).toBe('tool_1');
    expect(queue.size()).toBe(0);
  });

  it('should return null when dequeue empty', () => {
    const queue = new ToolExecutionQueue();
    const call = queue.dequeue();

    expect(call).toBeNull();
  });

  it('should peek without removing', () => {
    const queue = new ToolExecutionQueue();
    queue.enqueue({
      id: 'tool_1',
      name: 'read_file',
      input: {},
    });

    const call = queue.peek();

    expect(call?.id).toBe('tool_1');
    expect(queue.size()).toBe(1);
  });

  it('should clear queue', () => {
    const queue = new ToolExecutionQueue();
    queue.enqueue({ id: 'tool_1', name: 'test', input: {} });
    queue.enqueue({ id: 'tool_2', name: 'test', input: {} });
    queue.clear();

    expect(queue.size()).toBe(0);
  });

  it('should check if empty', () => {
    const queue = new ToolExecutionQueue();
    expect(queue.isEmpty()).toBe(true);

    queue.enqueue({ id: 'tool_1', name: 'test', input: {} });
    expect(queue.isEmpty()).toBe(false);
  });

  it('should maintain FIFO order', () => {
    const queue = new ToolExecutionQueue();
    queue.enqueue({ id: 'tool_1', name: 'test', input: {} });
    queue.enqueue({ id: 'tool_2', name: 'test', input: {} });
    queue.enqueue({ id: 'tool_3', name: 'test', input: {} });

    expect(queue.dequeue()?.id).toBe('tool_1');
    expect(queue.dequeue()?.id).toBe('tool_2');
    expect(queue.dequeue()?.id).toBe('tool_3');
  });
});
