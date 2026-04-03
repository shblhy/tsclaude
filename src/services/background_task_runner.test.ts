/**
 * 测试：BackgroundTaskRunner - 后台任务运行器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { BackgroundTaskRunner, type Task } from './background_task_runner';

describe('BackgroundTaskRunner', () => {
  let runner: BackgroundTaskRunner;

  beforeEach(() => {
    runner = new BackgroundTaskRunner();
  });

  it('should run task in background', async () => {
    let executed = false;
    const task: Task = async () => {
      executed = true;
      return 'done';
    };

    const taskId = runner.run(task);
    expect(taskId).toMatch(/^task_/);

    await runner.wait(taskId);
    expect(executed).toBe(true);
  });

  it('should track task status', async () => {
    const task: Task = async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
      return 'result';
    };

    const id = runner.run(task);
    expect(runner.getStatus(id)).toBe('running');

    await runner.wait(id);
    expect(runner.getStatus(id)).toBe('completed');
  });

  it('should get task result', async () => {
    const task: Task = async () => 'test-result';

    const id = runner.run(task);
    await runner.wait(id);

    const result = runner.getResult(id);
    expect(result).toBe('test-result');
  });

  it('should list running tasks', async () => {
    const task1: Task = async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    };
    const task2: Task = async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    };

    runner.run(task1);
    runner.run(task2);

    const running = runner.listRunning();
    expect(running.length).toBeGreaterThanOrEqual(1);
  });
});
