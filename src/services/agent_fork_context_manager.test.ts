/**
 * AgentForkContextManager 测试
 *
 * 对应 Claude Code 的 Agent fork 机制
 * 当父 Agent 创建子 Agent 时，注入 fork_directive 防止递归 fork
 * 子 Agent 继承父 Agent 的部分对话上下文
 */
import { describe, it, expect } from 'vitest';
import { AgentForkContextManager, FORK_DIRECTIVE_MARKER } from './agent_fork_context_manager.js';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

describe('AgentForkContextManager', () => {
  describe('createForkDirective', () => {
    it('生成包含标记的 fork 指令', () => {
      const manager = new AgentForkContextManager();
      const directive = manager.createForkDirective();
      expect(directive).toContain(FORK_DIRECTIVE_MARKER);
    });

    it('fork 指令包含防递归说明', () => {
      const manager = new AgentForkContextManager();
      const directive = manager.createForkDirective();
      expect(directive.toLowerCase()).toMatch(/subagent|fork|agent/i);
    });
  });

  describe('hasForkDirective', () => {
    it('消息列表无 fork 指令返回 false', () => {
      const manager = new AgentForkContextManager();
      const messages: Message[] = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'world' },
      ];
      expect(manager.hasForkDirective(messages)).toBe(false);
    });

    it('消息列表有 fork 指令返回 true', () => {
      const manager = new AgentForkContextManager();
      const messages: Message[] = [
        { role: 'user', content: `${FORK_DIRECTIVE_MARKER} some directive` },
      ];
      expect(manager.hasForkDirective(messages)).toBe(true);
    });
  });

  describe('injectForkDirective', () => {
    it('注入后消息列表中包含 fork 指令', () => {
      const manager = new AgentForkContextManager();
      const messages: Message[] = [
        { role: 'user', content: 'original message' },
      ];
      const injected = manager.injectForkDirective(messages);
      expect(manager.hasForkDirective(injected)).toBe(true);
    });

    it('不修改原始消息列表', () => {
      const manager = new AgentForkContextManager();
      const original: Message[] = [
        { role: 'user', content: 'original' },
      ];
      const copy = [...original];
      manager.injectForkDirective(original);
      expect(original).toEqual(copy);
    });

    it('已有 fork 指令时不重复注入', () => {
      const manager = new AgentForkContextManager();
      const messages: Message[] = [
        { role: 'user', content: `${FORK_DIRECTIVE_MARKER} already here` },
      ];
      const injected = manager.injectForkDirective(messages);
      // 只应有一个 fork 指令
      const count = injected.filter(m => m.content.includes(FORK_DIRECTIVE_MARKER)).length;
      expect(count).toBe(1);
    });
  });

  describe('extractContextMessages', () => {
    it('限制继承的消息数量', () => {
      const manager = new AgentForkContextManager({ maxContextMessages: 5 });
      const messages: Message[] = Array(20).fill(null).map((_, i) => ({
        role: i % 2 === 0 ? 'user' : 'assistant',
        content: `msg ${i}`,
      }));
      const extracted = manager.extractContextMessages(messages);
      expect(extracted.length).toBeLessThanOrEqual(5);
    });

    it('消息不超过限制时全部保留', () => {
      const manager = new AgentForkContextManager({ maxContextMessages: 10 });
      const messages: Message[] = [
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
      ];
      const extracted = manager.extractContextMessages(messages);
      expect(extracted.length).toBe(2);
    });

    it('提取最后 N 条消息（保留最新上下文）', () => {
      const manager = new AgentForkContextManager({ maxContextMessages: 3 });
      const messages: Message[] = [
        { role: 'user', content: 'old1' },
        { role: 'assistant', content: 'old2' },
        { role: 'user', content: 'recent1' },
        { role: 'assistant', content: 'recent2' },
        { role: 'user', content: 'latest' },
      ];
      const extracted = manager.extractContextMessages(messages);
      expect(extracted.map(m => m.content)).toContain('latest');
      expect(extracted.map(m => m.content)).not.toContain('old1');
    });
  });

  describe('prepareSubAgentMessages', () => {
    it('为子 Agent 准备注入了 fork 指令的消息', () => {
      const manager = new AgentForkContextManager();
      const parentMessages: Message[] = [
        { role: 'user', content: 'parent context' },
        { role: 'assistant', content: 'parent response' },
      ];
      const result = manager.prepareSubAgentMessages(parentMessages);
      expect(manager.hasForkDirective(result)).toBe(true);
    });
  });
});
