/**
 * TDD: StreamingEventRouter - 流式事件路由分发器
 */
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingEventRouter } from './streaming_event_router.js';

describe('StreamingEventRouter', () => {
  it('routes text_delta events to text handler', () => {
    const router = new StreamingEventRouter();
    const received: string[] = [];
    router.on('text_delta', (delta: string) => received.push(delta));
    router.dispatch({ type: 'text_delta', text: 'hello' });
    assert.deepEqual(received, ['hello']);
  });

  it('routes tool_use_start events to tool handler', () => {
    const router = new StreamingEventRouter();
    const received: Array<{ name: string; id: string }> = [];
    router.on('tool_use_start', (e: { name: string; id: string }) => received.push(e));
    router.dispatch({ type: 'tool_use_start', name: 'Bash', id: 'tu_1' });
    assert.equal(received.length, 1);
    assert.equal(received[0].name, 'Bash');
  });

  it('routes tool_use_delta events', () => {
    const router = new StreamingEventRouter();
    const chunks: string[] = [];
    router.on('tool_use_delta', (c: string) => chunks.push(c));
    router.dispatch({ type: 'tool_use_delta', partial_json: '{"cmd":' });
    assert.deepEqual(chunks, ['{"cmd":']);
  });

  it('routes message_stop events', () => {
    const router = new StreamingEventRouter();
    let stopped = false;
    router.on('message_stop', () => { stopped = true; });
    router.dispatch({ type: 'message_stop' });
    assert.equal(stopped, true);
  });

  it('supports multiple listeners for the same event', () => {
    const router = new StreamingEventRouter();
    const log: string[] = [];
    router.on('text_delta', () => log.push('a'));
    router.on('text_delta', () => log.push('b'));
    router.dispatch({ type: 'text_delta', text: 'x' });
    assert.deepEqual(log, ['a', 'b']);
  });

  it('off() removes a specific listener', () => {
    const router = new StreamingEventRouter();
    const log: string[] = [];
    const handler = () => log.push('a');
    router.on('text_delta', handler);
    router.off('text_delta', handler);
    router.dispatch({ type: 'text_delta', text: 'x' });
    assert.deepEqual(log, []);
  });

  it('ignores events with no registered handlers', () => {
    const router = new StreamingEventRouter();
    // Should not throw
    router.dispatch({ type: 'thinking_delta', thinking: '...' });
  });

  it('routes thinking_delta events', () => {
    const router = new StreamingEventRouter();
    const thoughts: string[] = [];
    router.on('thinking_delta', (t: string) => thoughts.push(t));
    router.dispatch({ type: 'thinking_delta', thinking: 'reasoning...' });
    assert.deepEqual(thoughts, ['reasoning...']);
  });

  it('clear() removes all listeners for an event', () => {
    const router = new StreamingEventRouter();
    const log: string[] = [];
    router.on('message_stop', () => log.push('stop'));
    router.clear('message_stop');
    router.dispatch({ type: 'message_stop' });
    assert.deepEqual(log, []);
  });

  it('dispatchedCount tracks total dispatched events', () => {
    const router = new StreamingEventRouter();
    router.dispatch({ type: 'text_delta', text: 'a' });
    router.dispatch({ type: 'text_delta', text: 'b' });
    router.dispatch({ type: 'message_stop' });
    assert.equal(router.dispatchedCount, 3);
  });
});
