import { describe, it, expect, beforeEach } from 'bun:test';
import { SignalHandler } from './signal_handler.js';

describe('SignalHandler', () => {
  let handler: SignalHandler;

  beforeEach(() => {
    handler = new SignalHandler();
  });

  it('registers shutdown handler', () => {
    let called = false;
    handler.onShutdown(() => { called = true; });
    handler.simulateSignal('SIGTERM');
    expect(called).toBe(true);
  });

  it('calls multiple handlers in order', () => {
    const order: number[] = [];
    handler.onShutdown(() => order.push(1));
    handler.onShutdown(() => order.push(2));
    handler.simulateSignal('SIGTERM');
    expect(order).toEqual([1, 2]);
  });

  it('tracks shutdown state', () => {
    expect(handler.isShuttingDown()).toBe(false);
    handler.simulateSignal('SIGINT');
    expect(handler.isShuttingDown()).toBe(true);
  });

  it('only calls handlers once for multiple signals', () => {
    let count = 0;
    handler.onShutdown(() => count++);
    handler.simulateSignal('SIGTERM');
    handler.simulateSignal('SIGTERM');
    expect(count).toBe(1);
  });
});
