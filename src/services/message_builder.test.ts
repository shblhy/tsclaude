/**
 * MessageBuilder 测试
 *
 * 测试 API 消息构建器
 */

import { MessageBuilder } from './message_builder';

describe('MessageBuilder', () => {
  it('should create empty builder', () => {
    const builder = new MessageBuilder();
    expect(builder.build()).toEqual([]);
  });

  it('should add user message', () => {
    const builder = new MessageBuilder();
    builder.addUser('Hello');

    expect(builder.build()).toEqual([
      { role: 'user', content: 'Hello' },
    ]);
  });

  it('should add assistant message', () => {
    const builder = new MessageBuilder();
    builder.addAssistant('Hi there');

    expect(builder.build()).toEqual([
      { role: 'assistant', content: 'Hi there' },
    ]);
  });

  it('should add multiple messages', () => {
    const builder = new MessageBuilder();
    builder.addUser('Hello');
    builder.addAssistant('Hi');
    builder.addUser('How are you?');

    expect(builder.build()).toEqual([
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' },
      { role: 'user', content: 'How are you?' },
    ]);
  });

  it('should add tool result', () => {
    const builder = new MessageBuilder();
    builder.addToolResult('tool_1', 'result data');

    const messages = builder.build();
    expect(messages[0].role).toBe('user');
    expect(messages[0].content).toContain('tool_1');
  });

  it('should clear messages', () => {
    const builder = new MessageBuilder();
    builder.addUser('Hello');
    builder.clear();

    expect(builder.build()).toEqual([]);
  });

  it('should get message count', () => {
    const builder = new MessageBuilder();
    builder.addUser('Hello');
    builder.addAssistant('Hi');

    expect(builder.count()).toBe(2);
  });
});
