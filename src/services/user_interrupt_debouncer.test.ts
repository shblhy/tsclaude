/**
 * TDD: UserInterruptDebouncer - 用户中断防抖动处理器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UserInterruptDebouncer } from './user_interrupt_debouncer.js';

describe('UserInterruptDebouncer', () => {
  it('fires handler after debounce window on single interrupt', async () => {
    const events: string[] = [];
    const debouncer = new UserInterruptDebouncer({
      debounceMs: 50,
      onSingleInterrupt: () => { events.push('single'); },
      onDoubleInterrupt: () => { events.push('double'); },
    });
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 80));
    assert.deepEqual(events, ['single']);
    debouncer.dispose();
  });

  it('fires double handler when two interrupts arrive within window', async () => {
    const events: string[] = [];
    const debouncer = new UserInterruptDebouncer({
      debounceMs: 100,
      doubleWindowMs: 300,
      onSingleInterrupt: () => { events.push('single'); },
      onDoubleInterrupt: () => { events.push('double'); },
    });
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 30));
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 150));
    assert.deepEqual(events, ['double']);
    debouncer.dispose();
  });

  it('counts total signals received', async () => {
    const debouncer = new UserInterruptDebouncer({
      debounceMs: 20,
      onSingleInterrupt: () => {},
      onDoubleInterrupt: () => {},
    });
    debouncer.signal();
    debouncer.signal();
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 50));
    assert.equal(debouncer.totalSignals, 3);
    debouncer.dispose();
  });

  it('resets double-window counter after window expires', async () => {
    const events: string[] = [];
    const debouncer = new UserInterruptDebouncer({
      debounceMs: 30,
      doubleWindowMs: 60,
      onSingleInterrupt: () => { events.push('single'); },
      onDoubleInterrupt: () => { events.push('double'); },
    });
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 110)); // wait past double window
    debouncer.signal();
    await new Promise((r) => setTimeout(r, 60));
    // Both should trigger single, not double
    assert.equal(events.filter((e) => e === 'single').length, 2);
    assert.equal(events.filter((e) => e === 'double').length, 0);
    debouncer.dispose();
  });

  it('dispose cancels pending debounce timers', async () => {
    const events: string[] = [];
    const debouncer = new UserInterruptDebouncer({
      debounceMs: 100,
      onSingleInterrupt: () => { events.push('single'); },
      onDoubleInterrupt: () => { events.push('double'); },
    });
    debouncer.signal();
    debouncer.dispose();
    await new Promise((r) => setTimeout(r, 150));
    assert.deepEqual(events, []);
  });
});
