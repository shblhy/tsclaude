/**
 * 测试：MessageRouter - 消息路由器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MessageRouter, type RouteHandler } from './message_router';

describe('MessageRouter', () => {
  let router: MessageRouter;

  beforeEach(() => {
    router = new MessageRouter();
  });

  it('should register route handler', () => {
    const handler: RouteHandler = async (msg) => ({ handled: true });
    router.register('tool_use', handler);
    expect(router.hasRoute('tool_use')).toBe(true);
  });

  it('should route message to handler', async () => {
    let received = '';
    router.register('user', async (msg) => {
      received = msg.content;
      return { handled: true };
    });

    await router.route({ type: 'user', content: 'hello' });
    expect(received).toBe('hello');
  });

  it('should handle unregistered route', async () => {
    const result = await router.route({ type: 'unknown', content: 'test' });
    expect(result.handled).toBe(false);
  });

  it('should support middleware', async () => {
    const log: string[] = [];

    router.use(async (msg, next) => {
      log.push('before');
      const result = await next();
      log.push('after');
      return result;
    });

    router.register('test', async () => {
      log.push('handler');
      return { handled: true };
    });

    await router.route({ type: 'test', content: '' });
    expect(log).toEqual(['before', 'handler', 'after']);
  });
});
