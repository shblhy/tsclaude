/**
 * 遥测开关测试
 * 测试 TSCLAUDE_TELEMETRY 环境变量控制遥测开关
 *
 * 运行方式：npx tsx tests/test_telemetry.ts
 */
import {
  TelemetryService,
  isTelemetryEnabled,
  type TelemetryEvent,
} from '../src/services/telemetry.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 测试 1：默认情况下遥测启用
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  const service = new TelemetryService();
  assert('默认-遥测启用', service.isEnabled === true, `isEnabled: ${service.isEnabled}`);
}

// 测试 2：TSCLAUDE_TELEMETRY=off 禁用遥测
{
  process.env['TSCLAUDE_TELEMETRY'] = 'off';
  const service = new TelemetryService();
  assert('off-遥测禁用', service.isEnabled === false, `isEnabled: ${service.isEnabled}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 3：TSCLAUDE_TELEMETRY=0 禁用遥测
{
  process.env['TSCLAUDE_TELEMETRY'] = '0';
  const service = new TelemetryService();
  assert('0-遥测禁用', service.isEnabled === false, `isEnabled: ${service.isEnabled}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 4：TSCLAUDE_TELEMETRY=false 禁用遥测
{
  process.env['TSCLAUDE_TELEMETRY'] = 'false';
  const service = new TelemetryService();
  assert('false-遥测禁用', service.isEnabled === false, `isEnabled: ${service.isEnabled}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 5：TSCLAUDE_TELEMETRY=on 启用遥测
{
  process.env['TSCLAUDE_TELEMETRY'] = 'on';
  const service = new TelemetryService();
  assert('on-遥测启用', service.isEnabled === true, `isEnabled: ${service.isEnabled}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 6：禁用时 track 不记录事件
{
  process.env['TSCLAUDE_TELEMETRY'] = 'off';
  const service = new TelemetryService();
  service.track('test_event', { key: 'value' });
  const events = service.getEvents();
  assert('禁用时-不记录事件', events.length === 0, `数量: ${events.length}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 7：启用时 track 记录事件
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  const service = new TelemetryService();
  service.track('user_action', { command: '/help' });
  const events = service.getEvents();
  assert('启用时-记录事件', events.length === 1, `数量: ${events.length}`);
  assert('启用时-事件名正确', events[0]?.name === 'user_action', `名称: ${events[0]?.name}`);
  assert('启用时-事件数据正确', (events[0]?.data as any)?.command === '/help');
}

// 测试 8：getEvents 返回事件副本（不可外部修改）
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  const service = new TelemetryService();
  service.track('event_a', {});
  const events1 = service.getEvents();
  events1.push({ name: 'injected', data: {}, timestamp: 0 });
  const events2 = service.getEvents();
  assert('getEvents-返回副本', events2.length === 1, `数量: ${events2.length}`);
}

// 测试 9：clearEvents 清空事件队列
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  const service = new TelemetryService();
  service.track('event_1', {});
  service.track('event_2', {});
  service.clearEvents();
  assert('clearEvents-清空', service.getEvents().length === 0);
}

// 测试 10：isTelemetryEnabled 函数正确工作
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  assert('函数-默认启用', isTelemetryEnabled() === true);

  process.env['TSCLAUDE_TELEMETRY'] = 'off';
  assert('函数-off禁用', isTelemetryEnabled() === false);

  delete process.env['TSCLAUDE_TELEMETRY'];
}

// 测试 11：事件包含时间戳
{
  delete process.env['TSCLAUDE_TELEMETRY'];
  const before = Date.now();
  const service = new TelemetryService();
  service.track('timed_event', {});
  const after = Date.now();
  const events = service.getEvents();
  const ts = events[0]?.timestamp ?? 0;
  assert('事件-有时间戳', ts >= before && ts <= after, `timestamp: ${ts}, before: ${before}`);
}

// 测试 12：大小写不敏感的 off 值
{
  process.env['TSCLAUDE_TELEMETRY'] = 'OFF';
  const service = new TelemetryService();
  assert('OFF大写-禁用', service.isEnabled === false, `isEnabled: ${service.isEnabled}`);
  delete process.env['TSCLAUDE_TELEMETRY'];
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
