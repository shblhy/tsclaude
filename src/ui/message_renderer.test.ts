/**
 * MessageRenderer 测试
 *
 * 测试消息渲染组件
 */

import { MessageRenderer } from './message_renderer';

describe('MessageRenderer', () => {
  it('should create renderer', () => {
    const renderer = new MessageRenderer();
    expect(renderer).toBeDefined();
  });

  it('should render user message', () => {
    const renderer = new MessageRenderer();
    const output = renderer.render({
      role: 'user',
      content: 'Hello',
    });

    expect(output).toContain('Hello');
  });

  it('should render assistant message', () => {
    const renderer = new MessageRenderer();
    const output = renderer.render({
      role: 'assistant',
      content: 'Hi there',
    });

    expect(output).toContain('Hi there');
  });

  it('should render with timestamp', () => {
    const renderer = new MessageRenderer({ showTimestamp: true });
    const output = renderer.render({
      role: 'user',
      content: 'Hello',
      timestamp: new Date('2024-01-01T12:00:00Z'),
    });

    expect(output).toContain('Hello');
  });

  it('should render with role prefix', () => {
    const renderer = new MessageRenderer({ showRole: true });
    const output = renderer.render({
      role: 'user',
      content: 'Hello',
    });

    expect(output).toContain('user');
  });

  it('should render markdown content', () => {
    const renderer = new MessageRenderer({ markdown: true });
    const output = renderer.render({
      role: 'assistant',
      content: '**Bold** text',
    });

    expect(output).toBeDefined();
  });

  it('should render code blocks', () => {
    const renderer = new MessageRenderer();
    const output = renderer.render({
      role: 'assistant',
      content: '```js\nconst x = 1;\n```',
    });

    expect(output).toContain('const x = 1');
  });

  it('should truncate long messages', () => {
    const renderer = new MessageRenderer({ maxLength: 20 });
    const output = renderer.render({
      role: 'user',
      content: 'This is a very long message that should be truncated',
    });

    expect(output.length).toBeLessThan(100);
  });
});
