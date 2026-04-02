/**
 * 会话状态快照（Checkpoint）测试
 * 测试会话中间状态的保存、恢复和管理
 *
 * 运行方式：npx tsx tests/test_session_checkpoint.ts
 */
import {
  SessionCheckpointManager,
  type SessionCheckpoint,
} from '../src/services/session_checkpoint.js';
import * as os from 'node:os';
import * as path from 'node:path';
import * as fs from 'node:fs';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 使用临时目录进行测试
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'checkpoint-test-'));

function cleanup() {
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}

const mockMessages = [
  { role: 'user' as const, content: '帮我修复登录 bug' },
  { role: 'assistant' as const, content: '好的，我来看看代码' },
  { role: 'user' as const, content: '文件在 src/auth.ts' },
];

// 测试 1：保存快照到磁盘
{
  const manager = new SessionCheckpointManager(tmpDir);
  const checkpoint = manager.save('session-001', mockMessages, { label: '初始状态' });
  assert('保存-有ID', typeof checkpoint.id === 'string' && checkpoint.id.length > 0, `id: ${checkpoint.id}`);
  assert('保存-消息数正确', checkpoint.messageCount === 3, `count: ${checkpoint.messageCount}`);
}

// 测试 2：列出所有快照
{
  const manager = new SessionCheckpointManager(tmpDir);
  manager.save('session-001', mockMessages);
  const list = manager.list('session-001');
  assert('列出-有快照', list.length >= 1, `数量: ${list.length}`);
}

// 测试 3：从磁盘加载快照
{
  const manager = new SessionCheckpointManager(tmpDir);
  const saved = manager.save('session-002', mockMessages);
  const loaded = manager.load(saved.id);
  assert('加载-不为null', loaded !== null, '期望非 null');
  assert('加载-消息数正确', loaded?.messages.length === 3, `消息数: ${loaded?.messages.length}`);
  assert('加载-内容正确', loaded?.messages[0]?.content === '帮我修复登录 bug',
    `content: ${loaded?.messages[0]?.content}`);
}

// 测试 4：不存在的快照返回 null
{
  const manager = new SessionCheckpointManager(tmpDir);
  const result = manager.load('nonexistent-id');
  assert('不存在-返回null', result === null, `result: ${result}`);
}

// 测试 5：快照包含时间戳
{
  const manager = new SessionCheckpointManager(tmpDir);
  const before = Date.now();
  const checkpoint = manager.save('session-003', mockMessages);
  const after = Date.now();
  assert('时间戳-有效', checkpoint.timestamp >= before && checkpoint.timestamp <= after,
    `ts: ${checkpoint.timestamp}`);
}

// 测试 6：多个快照可以独立管理
{
  const manager = new SessionCheckpointManager(tmpDir);
  const cp1 = manager.save('session-multi', mockMessages.slice(0, 1));
  const cp2 = manager.save('session-multi', mockMessages.slice(0, 2));
  const cp3 = manager.save('session-multi', mockMessages);

  const list = manager.list('session-multi');
  assert('多快照-数量>=3', list.length >= 3, `数量: ${list.length}`);

  const loaded3 = manager.load(cp3.id);
  assert('多快照-各自独立', loaded3?.messages.length === 3,
    `消息数: ${loaded3?.messages.length}`);
}

// 测试 7：删除快照
{
  const manager = new SessionCheckpointManager(tmpDir);
  const cp = manager.save('session-del', mockMessages);
  manager.delete(cp.id);
  const loaded = manager.load(cp.id);
  assert('删除-加载为null', loaded === null, `loaded: ${loaded}`);
}

// 测试 8：快照包含 label 元数据
{
  const manager = new SessionCheckpointManager(tmpDir);
  const cp = manager.save('session-label', mockMessages, { label: '功能完成后' });
  const loaded = manager.load(cp.id);
  assert('label-已保存', loaded?.label === '功能完成后', `label: ${loaded?.label}`);
}

// 测试 9：同一 session 按时间排序列出快照
{
  const manager = new SessionCheckpointManager(tmpDir);
  const sid = 'session-sorted';
  manager.save(sid, mockMessages.slice(0, 1));
  manager.save(sid, mockMessages.slice(0, 2));
  const list = manager.list(sid);
  assert('排序-有序', list.length >= 2, `数量: ${list.length}`);
  // 最新的在前
  assert('排序-最新在前', (list[0]?.timestamp ?? 0) >= (list[1]?.timestamp ?? 0),
    `ts0: ${list[0]?.timestamp}, ts1: ${list[1]?.timestamp}`);
}

// 测试 10：getLatest 获取最新快照
{
  const manager = new SessionCheckpointManager(tmpDir);
  const sid = 'session-latest';
  manager.save(sid, mockMessages.slice(0, 1));
  const latest = manager.save(sid, mockMessages);
  const retrieved = manager.getLatest(sid);
  assert('getLatest-消息数最多', retrieved?.messages.length === 3,
    `消息数: ${retrieved?.messages.length}`);
}

cleanup();
console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
