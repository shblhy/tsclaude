/**
 * TDD 测试：AgentMessageBridge
 *
 * 对应 Claude Code 的 Agent Fork 消息传递机制：
 * 在父 Agent 与子 Agent 之间路由消息，支持广播和单播
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentMessageBridge, type AgentMessage } from './agent_message_bridge.js';

describe('AgentMessageBridge', () => {
  // ── register / unregister ────────────────────────────────────────────────────

  it('register adds an agent', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('agent-1');
    assert.ok(bridge.isRegistered('agent-1'));
  });

  it('unregister removes an agent', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('agent-1');
    bridge.unregister('agent-1');
    assert.equal(bridge.isRegistered('agent-1'), false);
  });

  it('double-register is a no-op', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('agent-1');
    bridge.register('agent-1');
    assert.equal(bridge.registeredAgents().length, 1);
  });

  // ── send / receive ───────────────────────────────────────────────────────────

  it('send delivers message to target agent inbox', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('agent-1');
    bridge.register('agent-2');
    bridge.send({ from: 'agent-1', to: 'agent-2', content: 'hello' });
    const inbox = bridge.receive('agent-2');
    assert.equal(inbox.length, 1);
    assert.equal(inbox[0].content, 'hello');
  });

  it('send to unknown agent is a no-op', () => {
    const bridge = new AgentMessageBridge();
    assert.doesNotThrow(() =>
      bridge.send({ from: 'agent-1', to: 'no-such', content: 'hi' })
    );
  });

  it('receive clears inbox', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('agent-1');
    bridge.send({ from: 'root', to: 'agent-1', content: 'msg' });
    bridge.receive('agent-1');
    assert.equal(bridge.receive('agent-1').length, 0);
  });

  // ── broadcast ────────────────────────────────────────────────────────────────

  it('broadcast delivers to all registered agents except sender', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('root');
    bridge.register('agent-1');
    bridge.register('agent-2');
    bridge.broadcast({ from: 'root', content: 'announcement' });
    assert.equal(bridge.receive('agent-1').length, 1);
    assert.equal(bridge.receive('agent-2').length, 1);
    assert.equal(bridge.receive('root').length, 0);
  });

  // ── messageCount ─────────────────────────────────────────────────────────────

  it('messageCount returns total messages in all inboxes', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('a');
    bridge.register('b');
    bridge.send({ from: 'root', to: 'a', content: '1' });
    bridge.send({ from: 'root', to: 'a', content: '2' });
    bridge.send({ from: 'root', to: 'b', content: '3' });
    assert.equal(bridge.messageCount(), 3);
  });

  it('messageCount decreases after receive', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('a');
    bridge.send({ from: 'root', to: 'a', content: 'x' });
    bridge.receive('a');
    assert.equal(bridge.messageCount(), 0);
  });

  // ── clear ────────────────────────────────────────────────────────────────────

  it('clear empties all inboxes', () => {
    const bridge = new AgentMessageBridge();
    bridge.register('a');
    bridge.send({ from: 'root', to: 'a', content: 'x' });
    bridge.clear();
    assert.equal(bridge.messageCount(), 0);
  });
});
