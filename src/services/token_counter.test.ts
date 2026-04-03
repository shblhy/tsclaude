/**
 * TokenCounter 测试
 *
 * 测试 Token 计数和预算管理
 */

import { TokenCounter } from './token_counter';

describe('TokenCounter', () => {
  it('should create counter with budget', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    expect(counter.getRemaining()).toBe(1000);
  });

  it('should track input tokens', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    counter.addInput(100);

    expect(counter.getInputTokens()).toBe(100);
    expect(counter.getRemaining()).toBe(900);
  });

  it('should track output tokens', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    counter.addOutput(50);

    expect(counter.getOutputTokens()).toBe(50);
    expect(counter.getRemaining()).toBe(950);
  });

  it('should track both input and output', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    counter.addInput(100);
    counter.addOutput(50);

    expect(counter.getTotal()).toBe(150);
    expect(counter.getRemaining()).toBe(850);
  });

  it('should check if budget exceeded', () => {
    const counter = new TokenCounter({ maxTokens: 100 });
    counter.addInput(80);
    counter.addOutput(30);

    expect(counter.isExceeded()).toBe(true);
  });

  it('should not exceed with sufficient budget', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    counter.addInput(100);

    expect(counter.isExceeded()).toBe(false);
  });

  it('should reset counters', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    counter.addInput(100);
    counter.addOutput(50);
    counter.reset();

    expect(counter.getTotal()).toBe(0);
    expect(counter.getRemaining()).toBe(1000);
  });

  it('should estimate tokens from text', () => {
    const counter = new TokenCounter({ maxTokens: 1000 });
    const estimate = counter.estimate('Hello world');

    expect(estimate).toBeGreaterThan(0);
  });
});
