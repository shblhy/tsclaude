import { describe, it, expect, vi } from 'vitest';
import { CleanupRegistry, GracefulShutdown } from './cleanup_registry';

describe('CleanupRegistry', () => {
  it('runs registered cleanup functions', async () => {
    const registry = new CleanupRegistry();
    const called: string[] = [];

    registry.register(async () => { called.push('a'); });
    registry.register(async () => { called.push('b'); });

    await registry.runAll();
    expect(called).toContain('a');
    expect(called).toContain('b');
  });

  it('size returns the number of registered cleanups', () => {
    const registry = new CleanupRegistry();
    expect(registry.size).toBe(0);
    registry.register(async () => {});
    expect(registry.size).toBe(1);
  });

  it('unregisters cleanup function via returned canceler', async () => {
    const registry = new CleanupRegistry();
    const called: string[] = [];
    const unregister = registry.register(async () => { called.push('x'); });
    unregister();
    await registry.runAll();
    expect(called).toHaveLength(0);
  });

  it('clear removes all registrations', async () => {
    const registry = new CleanupRegistry();
    registry.register(async () => {});
    registry.register(async () => {});
    registry.clear();
    expect(registry.size).toBe(0);
  });

  it('single cleanup failure does not abort others', async () => {
    const registry = new CleanupRegistry();
    const called: string[] = [];
    registry.register(async () => { throw new Error('fail'); });
    registry.register(async () => { called.push('ok'); });
    await registry.runAll();
    expect(called).toContain('ok');
  });
});

describe('GracefulShutdown', () => {
  it('isShuttingDown is false initially', () => {
    const gs = new GracefulShutdown();
    expect(gs.isShuttingDown).toBe(false);
  });

  it('isShuttingDown becomes true after shutdown()', async () => {
    const gs = new GracefulShutdown();
    await gs.shutdown();
    expect(gs.isShuttingDown).toBe(true);
  });

  it('records exit code', async () => {
    const gs = new GracefulShutdown();
    await gs.shutdown(2);
    expect(gs.exitCode).toBe(2);
  });

  it('calls onShutdown listeners', async () => {
    const gs = new GracefulShutdown();
    const fired: boolean[] = [];
    gs.onShutdown(() => fired.push(true));
    await gs.shutdown();
    expect(fired).toHaveLength(1);
  });

  it('second shutdown call is no-op', async () => {
    const gs = new GracefulShutdown();
    const fired: number[] = [];
    gs.onShutdown(() => fired.push(1));
    await gs.shutdown();
    await gs.shutdown();
    expect(fired).toHaveLength(1);
  });
});
