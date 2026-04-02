// 桌面通知服务测试
// 运行方式：npx tsx tests/test_notifier.ts
//
// 测试 Notifier 类

import {
  Notifier,
  detectTerminal,
  formatNotificationMessage,
} from '../src/services/notifier.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 创建实例
{
  const notifier = new Notifier();
  assert('创建-实例存在', notifier !== null);
}

// Test 2: 默认阈值 30 秒
{
  const notifier = new Notifier();
  assert('默认阈值-30s', notifier.getThreshold() === 30000);
}

// Test 3: 自定义阈值
{
  const notifier = new Notifier({ thresholdMs: 10000 });
  assert('自定义阈值-10s', notifier.getThreshold() === 10000);
}

// Test 4: 设置阈值
{
  const notifier = new Notifier();
  notifier.setThreshold(5000);
  assert('设置阈值-5s', notifier.getThreshold() === 5000);
}

// Test 5: 禁用通知
{
  const notifier = new Notifier();
  notifier.setEnabled(false);
  assert('禁用-状态', !notifier.isEnabled());
}

// Test 6: 启用通知
{
  const notifier = new Notifier();
  notifier.setEnabled(false);
  notifier.setEnabled(true);
  assert('启用-状态', notifier.isEnabled());
}

// Test 7: shouldNotify 判断（短时间不通知）
{
  const notifier = new Notifier({ thresholdMs: 30000 });
  assert('短时间-不通知', !notifier.shouldNotify(5000));
}

// Test 8: shouldNotify 判断（长时间通知）
{
  const notifier = new Notifier({ thresholdMs: 30000 });
  assert('长时间-通知', notifier.shouldNotify(35000));
}

// Test 9: shouldNotify 禁用时不通知
{
  const notifier = new Notifier({ thresholdMs: 1000 });
  notifier.setEnabled(false);
  assert('禁用-不通知', !notifier.shouldNotify(5000));
}

// Test 10: detectTerminal 返回字符串
{
  const terminal = detectTerminal();
  assert('检测终端-返回字符串', typeof terminal === 'string');
  assert('检测终端-非空', terminal.length > 0);
}

// Test 11: formatNotificationMessage 基本格式
{
  const msg = formatNotificationMessage('操作完成', 5200);
  assert('格式化-包含消息', msg.includes('操作完成'));
  assert('格式化-包含时间', msg.includes('5.2'));
}

// Test 12: formatNotificationMessage 短时间
{
  const msg = formatNotificationMessage('done', 800);
  assert('格式化短-包含消息', msg.includes('done'));
}

// Test 13: formatNotificationMessage 长时间（分钟）
{
  const msg = formatNotificationMessage('完成', 125000);
  assert('格式化长-包含分钟', msg.includes('2') && msg.includes('m'));
}

// Test 14: getNotifyCommand 返回正确格式（macOS）
{
  const notifier = new Notifier();
  const cmd = notifier.getNotifyCommand('测试通知', 'tsclaude');
  assert('命令-是数组', Array.isArray(cmd));
  if (process.platform === 'darwin') {
    assert('命令-osascript', cmd[0] === 'osascript');
  } else {
    assert('命令-有内容', cmd.length > 0);
  }
}

// Test 15: bell 通知格式
{
  const notifier = new Notifier({ method: 'bell' });
  const bell = notifier.getBellSequence();
  assert('bell-是BEL字符', bell === '\x07');
}

// Test 16: 方法设置
{
  const notifier = new Notifier({ method: 'auto' });
  notifier.setMethod('bell');
  assert('方法-设置bell', notifier.getMethod() === 'bell');
  notifier.setMethod('osascript');
  assert('方法-设置osascript', notifier.getMethod() === 'osascript');
}

// Test 17: iterm2 通知序列
{
  const notifier = new Notifier({ method: 'iterm2' });
  const seq = notifier.getITerm2Sequence('hello');
  assert('iterm2-包含ESC', seq.includes('\x1b'));
  assert('iterm2-包含消息', seq.includes('hello'));
}

// Test 18: 阈值边界
{
  const notifier = new Notifier({ thresholdMs: 30000 });
  assert('边界-恰好等于', notifier.shouldNotify(30000));
  assert('边界-少1ms', !notifier.shouldNotify(29999));
}

// Test 19: 通知历史记录
{
  const notifier = new Notifier();
  notifier.recordNotification('test1', 5000);
  notifier.recordNotification('test2', 8000);
  const history = notifier.getHistory();
  assert('历史-2条', history.length === 2);
  assert('历史-第一条', history[0].message === 'test1');
  assert('历史-第二条', history[1].duration === 8000);
}

// Test 20: 清空历史
{
  const notifier = new Notifier();
  notifier.recordNotification('test', 5000);
  notifier.clearHistory();
  assert('清空历史-空', notifier.getHistory().length === 0);
}

console.log(`\nnotifier tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
