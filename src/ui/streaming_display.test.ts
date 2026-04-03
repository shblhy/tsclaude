/**
 * StreamingDisplay 测试
 *
 * 测试流式输出显示组件
 */

import { StreamingDisplay } from './streaming_display';

describe('StreamingDisplay', () => {
  it('should create display', () => {
    const display = new StreamingDisplay();
    expect(display).toBeDefined();
  });

  it('should append text chunk', () => {
    const display = new StreamingDisplay();
    display.append('Hello');
    display.append(' world');

    expect(display.getText()).toBe('Hello world');
  });

  it('should clear display', () => {
    const display = new StreamingDisplay();
    display.append('Hello');
    display.clear();

    expect(display.getText()).toBe('');
  });

  it('should get current text', () => {
    const display = new StreamingDisplay();
    display.append('Test');

    expect(display.getText()).toBe('Test');
  });

  it('should track if streaming', () => {
    const display = new StreamingDisplay();
    expect(display.isStreaming()).toBe(false);

    display.start();
    expect(display.isStreaming()).toBe(true);

    display.stop();
    expect(display.isStreaming()).toBe(false);
  });

  it('should emit update events', () => {
    const display = new StreamingDisplay();
    let updateCount = 0;

    display.onUpdate(() => {
      updateCount++;
    });

    display.append('Hello');
    display.append(' world');

    expect(updateCount).toBe(2);
  });

  it('should emit complete event', () => {
    const display = new StreamingDisplay();
    let completed = false;

    display.onComplete(() => {
      completed = true;
    });

    display.start();
    display.append('Hello');
    display.stop();

    expect(completed).toBe(true);
  });

  it('should get character count', () => {
    const display = new StreamingDisplay();
    display.append('Hello');

    expect(display.getLength()).toBe(5);
  });
});
