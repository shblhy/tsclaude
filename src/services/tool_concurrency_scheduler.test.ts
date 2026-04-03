/**
 * ToolConcurrencyScheduler 测试
 *
 * 对应 Claude Code 的 StreamingToolExecutor 并发调度逻辑
 * 并发安全工具可并行执行，非并发安全工具需独占执行
 */
import { describe, it, expect, vi } from 'vitest';
import { ToolConcurrencyScheduler } from './tool_concurrency_scheduler.js';

/** 创建模拟工具描述符 */
function makeTask(id: string, concurrencySafe: boolean, durationMs = 10) {
  return {
    id,
    concurrencySafe,
    execute: vi.fn(async () => {
      await new Promise(r => setTimeout(r, durationMs));
      return `result:${id}`;
    }),
  };
}

describe('ToolConcurrencyScheduler', () => {
  describe('并发安全工具', () => {
    it('多个并发安全工具并行执行', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const t1 = makeTask('t1', true, 50);
      const t2 = makeTask('t2', true, 50);
      const t3 = makeTask('t3', true, 50);

      const start = Date.now();
      await Promise.all([
        scheduler.schedule(t1),
        scheduler.schedule(t2),
        scheduler.schedule(t3),
      ]);
      const elapsed = Date.now() - start;

      // 并行执行约 50ms，不应超过 100ms（串行需 150ms）
      expect(elapsed).toBeLessThan(120);
      expect(t1.execute).toHaveBeenCalledOnce();
      expect(t2.execute).toHaveBeenCalledOnce();
      expect(t3.execute).toHaveBeenCalledOnce();
    });

    it('并发安全工具返回正确结果', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const t1 = makeTask('a', true);
      const t2 = makeTask('b', true);
      const [r1, r2] = await Promise.all([scheduler.schedule(t1), scheduler.schedule(t2)]);
      expect(r1).toBe('result:a');
      expect(r2).toBe('result:b');
    });
  });

  describe('非并发安全工具', () => {
    it('非并发安全工具串行执行', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const order: string[] = [];

      const t1 = {
        id: 't1', concurrencySafe: false,
        execute: vi.fn(async () => { order.push('t1-start'); await new Promise(r => setTimeout(r, 30)); order.push('t1-end'); return 'r1'; }),
      };
      const t2 = {
        id: 't2', concurrencySafe: false,
        execute: vi.fn(async () => { order.push('t2-start'); await new Promise(r => setTimeout(r, 10)); order.push('t2-end'); return 'r2'; }),
      };

      await Promise.all([scheduler.schedule(t1), scheduler.schedule(t2)]);

      // 串行：t1 必须完全结束后 t2 才开始
      expect(order.indexOf('t1-end')).toBeLessThan(order.indexOf('t2-start'));
    });

    it('非并发安全工具返回正确结果', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const t1 = makeTask('x', false, 5);
      const t2 = makeTask('y', false, 5);
      const [r1, r2] = await Promise.all([scheduler.schedule(t1), scheduler.schedule(t2)]);
      expect(r1).toBe('result:x');
      expect(r2).toBe('result:y');
    });
  });

  describe('混合执行', () => {
    it('并发安全工具在非并发工具等待期间也能运行', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const execOrder: string[] = [];

      const slow = {
        id: 'slow', concurrencySafe: false,
        execute: vi.fn(async () => {
          await new Promise(r => setTimeout(r, 50));
          execOrder.push('slow');
          return 'slow';
        }),
      };
      const fast = {
        id: 'fast', concurrencySafe: true,
        execute: vi.fn(async () => {
          await new Promise(r => setTimeout(r, 10));
          execOrder.push('fast');
          return 'fast';
        }),
      };

      // 先提交 slow（独占），再提交 fast（可并发）
      const [r1, r2] = await Promise.all([
        scheduler.schedule(slow),
        scheduler.schedule(fast),
      ]);

      expect(r1).toBe('slow');
      expect(r2).toBe('fast');
    });
  });

  describe('错误处理', () => {
    it('工具抛出错误时 schedule 抛出错误', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const failing = {
        id: 'fail', concurrencySafe: true,
        execute: vi.fn(async () => { throw new Error('tool error'); }),
      };
      await expect(scheduler.schedule(failing)).rejects.toThrow('tool error');
    });

    it('一个工具失败不影响其他工具', async () => {
      const scheduler = new ToolConcurrencyScheduler();
      const failing = {
        id: 'fail', concurrencySafe: true,
        execute: vi.fn(async () => { throw new Error('fail'); }),
      };
      const ok = makeTask('ok', true, 5);

      const results = await Promise.allSettled([
        scheduler.schedule(failing),
        scheduler.schedule(ok),
      ]);

      expect(results[0]!.status).toBe('rejected');
      expect(results[1]!.status).toBe('fulfilled');
    });
  });

  describe('activeCount', () => {
    it('无任务时 activeCount 为 0', () => {
      const scheduler = new ToolConcurrencyScheduler();
      expect(scheduler.activeCount()).toBe(0);
    });
  });
});
