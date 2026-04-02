/**
 * 测试：EventBus - 类型化事件总线
 *
 * Cycle 40：发布订阅、通配符、once、取消订阅
 */

import { EventBus } from '../src/infra/event_bus.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本订阅和发布 ──

console.log('基本订阅和发布');

{
  const bus = new EventBus();
  let received = '';
  bus.on('test', (data: string) => { received = data; });
  bus.emit('test', 'hello');
  assertEq(received, 'hello', '收到事件数据');
}

// ── 多个订阅者 ──

console.log('多个订阅者');

{
  const bus = new EventBus();
  const log: string[] = [];
  bus.on('test', () => log.push('a'));
  bus.on('test', () => log.push('b'));
  bus.on('test', () => log.push('c'));
  bus.emit('test', null);
  assertEq(log.join(','), 'a,b,c', '所有订阅者被通知');
}

// ── 不同事件 ──

console.log('不同事件');

{
  const bus = new EventBus();
  let testData = '';
  let otherData = '';
  bus.on('test', (d: string) => { testData = d; });
  bus.on('other', (d: string) => { otherData = d; });
  bus.emit('test', 'T');
  assertEq(testData, 'T', 'test 收到');
  assertEq(otherData, '', 'other 未收到');
}

// ── 取消订阅 ──

console.log('取消订阅');

{
  const bus = new EventBus();
  let count = 0;
  const unsub = bus.on('test', () => { count++; });
  bus.emit('test', null);
  assertEq(count, 1, '第一次收到');

  unsub();
  bus.emit('test', null);
  assertEq(count, 1, '取消后不再收到');
}

// ── once ──

console.log('once');

{
  const bus = new EventBus();
  let count = 0;
  bus.once('test', () => { count++; });
  bus.emit('test', null);
  bus.emit('test', null);
  bus.emit('test', null);
  assertEq(count, 1, 'once 只触发一次');
}

// ── 通配符 * ──

console.log('通配符 *');

{
  const bus = new EventBus();
  const events: string[] = [];
  bus.on('*', (_data: any, eventName?: string) => { events.push(eventName!); });
  bus.emit('foo', null);
  bus.emit('bar', null);
  bus.emit('baz', null);
  assertEq(events.join(','), 'foo,bar,baz', '通配符收到所有事件');
}

// ── off 移除指定事件所有监听 ──

console.log('off');

{
  const bus = new EventBus();
  let count = 0;
  bus.on('test', () => { count++; });
  bus.on('test', () => { count++; });
  bus.off('test');
  bus.emit('test', null);
  assertEq(count, 0, 'off 移除所有监听');
}

// ── removeAllListeners ──

console.log('removeAllListeners');

{
  const bus = new EventBus();
  let count = 0;
  bus.on('a', () => { count++; });
  bus.on('b', () => { count++; });
  bus.removeAllListeners();
  bus.emit('a', null);
  bus.emit('b', null);
  assertEq(count, 0, '全部移除');
}

// ── listenerCount ──

console.log('listenerCount');

{
  const bus = new EventBus();
  assertEq(bus.listenerCount('test'), 0, '初始为 0');
  bus.on('test', () => {});
  bus.on('test', () => {});
  assertEq(bus.listenerCount('test'), 2, '2 个监听');
  bus.on('other', () => {});
  assertEq(bus.listenerCount('test'), 2, '其他事件不影响');
}

// ── 事件中发布事件（重入安全） ──

console.log('重入安全');

{
  const bus = new EventBus();
  const log: string[] = [];
  bus.on('a', () => {
    log.push('a');
    bus.emit('b', null);
  });
  bus.on('b', () => {
    log.push('b');
  });
  bus.emit('a', null);
  assertEq(log.join(','), 'a,b', '嵌套发布正常');
}

// ── 无订阅者时发布不报错 ──

console.log('无订阅者发布');

{
  const bus = new EventBus();
  bus.emit('nonexistent', 'data'); // should not throw
  passed++;
}

// ── eventNames ──

console.log('eventNames');

{
  const bus = new EventBus();
  bus.on('foo', () => {});
  bus.on('bar', () => {});
  bus.on('foo', () => {}); // 重复事件名

  const names = bus.eventNames();
  assertEq(names.length, 2, '2 个事件名');
  assert(names.includes('foo'), '包含 foo');
  assert(names.includes('bar'), '包含 bar');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
