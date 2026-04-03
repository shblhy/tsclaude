/**
 * 测试：PermissionBubbler - 权限冒泡处理器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { PermissionBubbler, type PermissionRequest } from './permission_bubbler';

describe('PermissionBubbler', () => {
  let bubbler: PermissionBubbler;

  beforeEach(() => {
    bubbler = new PermissionBubbler();
  });

  it('should bubble permission request to parent', async () => {
    let bubbled: PermissionRequest | null = null;

    bubbler.setHandler(async (req) => {
      bubbled = req;
      return { granted: true };
    });

    const req: PermissionRequest = {
      action: 'file.write',
      resource: '/test.txt',
      agentId: 'agent_1',
    };

    const result = await bubbler.request(req);
    expect(result.granted).toBe(true);
    expect(bubbled?.action).toBe('file.write');
  });

  it('should handle denied permission', async () => {
    bubbler.setHandler(async () => ({ granted: false, reason: 'unsafe' }));

    const req: PermissionRequest = {
      action: 'shell.exec',
      resource: 'rm -rf /',
      agentId: 'agent_2',
    };

    const result = await bubbler.request(req);
    expect(result.granted).toBe(false);
    expect(result.reason).toBe('unsafe');
  });

  it('should track pending requests', async () => {
    bubbler.setHandler(async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
      return { granted: true };
    });

    const req: PermissionRequest = {
      action: 'network.fetch',
      resource: 'https://api.example.com',
      agentId: 'agent_3',
    };

    const promise = bubbler.request(req);
    expect(bubbler.hasPending()).toBe(true);

    await promise;
    expect(bubbler.hasPending()).toBe(false);
  });
});
