/**
 * SendMessage 工具和 Agent 邮箱系统测试
 *
 * TDD：先测试，再实现
 */
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import {
  AgentMailbox,
  type MailboxMessage,
} from '../src/services/agent_mailbox.js';
import { SendMessageTool } from '../src/tools/send_message_tool.js';

// ────────────────────────────────────────────
// AgentMailbox 测试
// ────────────────────────────────────────────

let tmpDir: string;
let mailbox: AgentMailbox;

describe('AgentMailbox', () => {
  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-mailbox-'));
    mailbox = new AgentMailbox({ mailboxDir: tmpDir });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('发送消息到指定 agent', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'task done', content: 'hello' });
    const msgs = await mailbox.read('agent-1');
    assert.equal(msgs.length, 1);
    assert.equal(msgs[0].from, 'lead');
    assert.equal(msgs[0].content, 'hello');
  });

  test('读取后消息仍在（非破坏性读取）', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'test', content: 'msg' });
    await mailbox.read('agent-1');
    const msgs2 = await mailbox.read('agent-1');
    assert.equal(msgs2.length, 1, '非破坏性读取应保留消息');
  });

  test('读取并清空（破坏性读取）', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'test', content: 'msg' });
    const msgs = await mailbox.readAndClear('agent-1');
    assert.equal(msgs.length, 1);
    const empty = await mailbox.read('agent-1');
    assert.equal(empty.length, 0, '清空后应无消息');
  });

  test('多条消息按发送顺序排列', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'first', content: 'msg1' });
    await mailbox.send('agent-1', { from: 'lead', summary: 'second', content: 'msg2' });
    await mailbox.send('agent-1', { from: 'lead', summary: 'third', content: 'msg3' });

    const msgs = await mailbox.read('agent-1');
    assert.equal(msgs.length, 3);
    assert.equal(msgs[0].content, 'msg1');
    assert.equal(msgs[2].content, 'msg3');
  });

  test('广播到所有已注册 agents', async () => {
    mailbox.registerAgent('agent-1');
    mailbox.registerAgent('agent-2');
    mailbox.registerAgent('agent-3');

    await mailbox.broadcast('lead', 'broadcast msg', 'summary');

    const m1 = await mailbox.read('agent-1');
    const m2 = await mailbox.read('agent-2');
    const m3 = await mailbox.read('agent-3');

    assert.equal(m1.length, 1, 'agent-1 应收到广播');
    assert.equal(m2.length, 1, 'agent-2 应收到广播');
    assert.equal(m3.length, 1, 'agent-3 应收到广播');
  });

  test('广播不发给自己（发送者）', async () => {
    mailbox.registerAgent('lead');
    mailbox.registerAgent('worker');

    await mailbox.broadcast('lead', 'msg from lead', 'summary');

    const leadMsgs = await mailbox.read('lead');
    assert.equal(leadMsgs.length, 0, '广播不应发给自己');

    const workerMsgs = await mailbox.read('worker');
    assert.equal(workerMsgs.length, 1);
  });

  test('消息持久化到文件', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'test', content: 'hello' });
    const agentDir = path.join(tmpDir, 'agent-1');
    assert.ok(fs.existsSync(agentDir), 'agent 目录应存在');

    const files = fs.readdirSync(agentDir);
    assert.ok(files.length > 0, '应有消息文件');
  });

  test('新建 mailbox 恢复已有消息', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'persist', content: 'hello' });

    // 重新创建 mailbox（模拟重启）
    const mailbox2 = new AgentMailbox({ mailboxDir: tmpDir });
    const msgs = await mailbox2.read('agent-1');
    assert.equal(msgs.length, 1, '重启后应恢复消息');
    assert.equal(msgs[0].content, 'hello');
  });

  test('消息包含时间戳和 ID', async () => {
    await mailbox.send('agent-1', { from: 'lead', summary: 'test', content: 'hello' });
    const msgs = await mailbox.read('agent-1');
    assert.ok(msgs[0].id, '消息应有 ID');
    assert.ok(msgs[0].timestamp, '消息应有时间戳');
  });

  test('未收到消息时 read 返回空数组', async () => {
    const msgs = await mailbox.read('nonexistent-agent');
    assert.deepEqual(msgs, []);
  });
});

// ────────────────────────────────────────────
// SendMessageTool 工具测试
// ────────────────────────────────────────────

describe('SendMessageTool', () => {
  let toolMailbox: AgentMailbox;

  beforeEach(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'send-msg-tool-'));
    toolMailbox = new AgentMailbox({ mailboxDir: dir });
  });

  afterEach(() => {
    // cleanup handled by OS
  });

  test('工具名称为 SendMessage', () => {
    const tool = new SendMessageTool('sender', toolMailbox);
    assert.equal(tool.name, 'SendMessage');
  });

  test('发送消息给指定 agent', async () => {
    toolMailbox.registerAgent('target-agent');
    const tool = new SendMessageTool('sender', toolMailbox);

    const result = await tool.execute({
      to: 'target-agent',
      message: 'hello from sender',
      summary: 'greeting',
    });

    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0, '应有返回内容');

    const msgs = await toolMailbox.read('target-agent');
    assert.equal(msgs.length, 1);
    assert.equal(msgs[0].content, 'hello from sender');
  });

  test('广播使用 * 目标', async () => {
    toolMailbox.registerAgent('agent-a');
    toolMailbox.registerAgent('agent-b');
    const tool = new SendMessageTool('sender', toolMailbox);

    await tool.execute({
      to: '*',
      message: 'broadcast message',
      summary: 'broadcast',
    });

    const msgsA = await toolMailbox.read('agent-a');
    const msgsB = await toolMailbox.read('agent-b');
    assert.equal(msgsA.length, 1, 'agent-a 应收到广播');
    assert.equal(msgsB.length, 1, 'agent-b 应收到广播');
  });

  test('消息包含 summary 字段', async () => {
    toolMailbox.registerAgent('target');
    const tool = new SendMessageTool('sender', toolMailbox);

    await tool.execute({
      to: 'target',
      message: '{"type": "task_done"}',
      summary: '5-word preview here',
    });

    const msgs = await toolMailbox.read('target');
    assert.equal(msgs[0].summary, '5-word preview here');
  });

  test('isReadOnly 为 true', () => {
    const tool = new SendMessageTool('sender', toolMailbox);
    assert.equal(tool.isReadOnly(), true);
  });
});
