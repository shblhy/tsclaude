import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DebounceScheduler } from './debounce_scheduler.ts';

describe('DebounceScheduler', () => {
  it('fires after delay when no more calls', async () => {
    let fired = 0;
    const scheduler = new DebounceScheduler(() => { fired++; }, 20);
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 50));
    assert.equal(fired, 1);
  });

  it('resets timer on repeated calls', async () => {
    let fired = 0;
    const scheduler = new DebounceScheduler(() => { fired++; }, 30);
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 15));
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 15));
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 60));
    assert.equal(fired, 1);
  });

  it('cancel prevents firing', async () => {
    let fired = 0;
    const scheduler = new DebounceScheduler(() => { fired++; }, 20);
    scheduler.schedule();
    scheduler.cancel();
    await new Promise(r => setTimeout(r, 40));
    assert.equal(fired, 0);
  });

  it('isPending returns true while waiting', async () => {
    const scheduler = new DebounceScheduler(() => {}, 50);
    assert.equal(scheduler.isPending(), false);
    scheduler.schedule();
    assert.equal(scheduler.isPending(), true);
    await new Promise(r => setTimeout(r, 70));
    assert.equal(scheduler.isPending(), false);
  });

  it('flush fires immediately without waiting', async () => {
    let fired = 0;
    const scheduler = new DebounceScheduler(() => { fired++; }, 1000);
    scheduler.schedule();
    scheduler.flush();
    assert.equal(fired, 1);
  });

  it('getFireCount tracks total fires', async () => {
    const scheduler = new DebounceScheduler(() => {}, 10);
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 30));
    scheduler.schedule();
    await new Promise(r => setTimeout(r, 30));
    assert.equal(scheduler.getFireCount(), 2);
  });
});
