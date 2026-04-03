/**
 * TDD: AutoCompactTrigger - 上下文自动压缩触发器
 *
 * 测试覆盖：
 * 1. 基于上下文使用率阈值触发
 * 2. 基于消息数量阈值触发
 * 3. 冷却期内不重复触发
 * 4. 手动强制触发跳过冷却
 * 5. 触发后回调通知
 * 6. 多级告警（warning → critical → emergency）
 * 7. 重置后恢复正常触发
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AutoCompactTrigger,
  TriggerLevel,
  TriggerEvent,
  AutoCompactTriggerOptions,
} from './auto_compact_trigger.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('AutoCompactTrigger', () => {
  it('does not trigger below usage threshold', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.8 });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.5, messageCount: 5 });
    assert.equal(events.length, 0);
  });

  it('triggers at warning level when usage exceeds threshold', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.7 });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.75, messageCount: 10 });
    assert.equal(events.length, 1);
    assert.equal(events[0].level, 'warning');
  });

  it('triggers at critical level near 90%', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.7 });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.92, messageCount: 10 });
    assert.equal(events.length, 1);
    assert.equal(events[0].level, 'critical');
  });

  it('triggers at emergency level above 97%', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.7 });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.98, messageCount: 10 });
    assert.equal(events.length, 1);
    assert.equal(events[0].level, 'emergency');
  });

  it('triggers based on message count threshold', () => {
    const trigger = new AutoCompactTrigger({
      usageThreshold: 0.9,
      messageCountThreshold: 20,
    });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.3, messageCount: 25 });
    assert.equal(events.length, 1);
    assert.equal(events[0].reason, 'message_count');
  });

  it('respects cooldown period', () => {
    const trigger = new AutoCompactTrigger({
      usageThreshold: 0.7,
      cooldownMs: 1000,
    });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.8, messageCount: 10 });
    trigger.check({ usageRate: 0.85, messageCount: 11 }); // within cooldown
    assert.equal(events.length, 1);
  });

  it('force trigger bypasses cooldown', () => {
    const trigger = new AutoCompactTrigger({
      usageThreshold: 0.7,
      cooldownMs: 1000,
    });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.8, messageCount: 10 });
    trigger.forceTrigger();
    assert.equal(events.length, 2);
    assert.equal(events[1].forced, true);
  });

  it('reset clears last trigger time', () => {
    const trigger = new AutoCompactTrigger({
      usageThreshold: 0.7,
      cooldownMs: 60000, // 1 minute cooldown
    });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.8, messageCount: 10 });
    trigger.reset();
    trigger.check({ usageRate: 0.8, messageCount: 10 }); // should trigger again
    assert.equal(events.length, 2);
  });

  it('includes usageRate and messageCount in event', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.7 });
    const events: TriggerEvent[] = [];
    trigger.on('trigger', e => events.push(e));

    trigger.check({ usageRate: 0.82, messageCount: 15 });
    assert.equal(events[0].usageRate, 0.82);
    assert.equal(events[0].messageCount, 15);
  });

  it('shouldTrigger returns true when threshold exceeded', () => {
    const trigger = new AutoCompactTrigger({ usageThreshold: 0.7 });
    assert.equal(trigger.shouldTrigger({ usageRate: 0.8, messageCount: 5 }), true);
    assert.equal(trigger.shouldTrigger({ usageRate: 0.5, messageCount: 5 }), false);
  });
});
