import { describe, it, expect, beforeEach } from 'vitest';
import { ModelSelector, TaskType } from './model_selector.js';

describe('ModelSelector', () => {
  it('should select fast model for simple tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Simple);
    expect(model).toBe('claude-3-haiku-20240307');
  });

  it('should select balanced model for standard tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Standard);
    expect(model).toBe('claude-3-5-sonnet-20241022');
  });

  it('should select powerful model for complex tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Complex);
    expect(model).toBe('claude-3-opus-20240229');
  });

  it('should infer task type from prompt length', () => {
    const selector = new ModelSelector();
    const shortPrompt = 'Hello';
    const longPrompt = 'a'.repeat(5000);

    expect(selector.inferTaskType(shortPrompt)).toBe(TaskType.Simple);
    expect(selector.inferTaskType(longPrompt)).toBe(TaskType.Complex);
  });

  it('should infer task type from keywords', () => {
    const selector = new ModelSelector();
    expect(
      selector.inferTaskType('analyze this complex system')
    ).toBe(TaskType.Complex);
    expect(
      selector.inferTaskType('what is 2+2')
    ).toBe(TaskType.Simple);
  });

  it('should auto-select model based on prompt', () => {
    const selector = new ModelSelector();
    const model = selector.autoSelect('analyze this complex architecture');
    expect(model).toBe('claude-3-opus-20240229');
  });

  it('should respect custom model mapping', () => {
    const selector = new ModelSelector({
      [TaskType.Simple]: 'custom-fast-model',
    });
    expect(selector.select(TaskType.Simple)).toBe('custom-fast-model');
  });
});

describe('ModelSelector additional coverage', () => {
  let selector: ModelSelector;

  beforeEach(() => {
    selector = new ModelSelector();
  });

  it('infers Standard for medium-length prompt without keywords', () => {
    const mediumPrompt = 'Please help me with my TypeScript project. I have a module that needs some work done to it properly.';
    expect(selector.inferTaskType(mediumPrompt)).toBe(TaskType.Standard);
  });

  it('complex keywords take priority over simple keywords', () => {
    // "how to optimize" has both simple (how) and complex (optimize)
    expect(selector.inferTaskType('how to optimize this algorithm')).toBe(TaskType.Complex);
  });

  it('infers Complex for "design" keyword', () => {
    expect(selector.inferTaskType('Can you design a new database schema')).toBe(TaskType.Complex);
  });

  it('infers Complex for "refactor" keyword', () => {
    expect(selector.inferTaskType('Help me refactor this code')).toBe(TaskType.Complex);
  });

  it('infers Simple for "list" keyword', () => {
    expect(selector.inferTaskType('List all the files in this directory')).toBe(TaskType.Simple);
  });

  it('autoSelect returns string for any prompt', () => {
    expect(typeof selector.autoSelect('hello')).toBe('string');
    expect(selector.autoSelect('hello').length).toBeGreaterThan(0);
  });

  it('custom model override only affects specified type', () => {
    const custom = new ModelSelector({ [TaskType.Simple]: 'custom' });
    // Standard and Complex should remain defaults
    expect(custom.select(TaskType.Standard)).toBe(selector.select(TaskType.Standard));
    expect(custom.select(TaskType.Complex)).toBe(selector.select(TaskType.Complex));
  });

  it('returns Simple for very short prompts', () => {
    expect(selector.inferTaskType('hi')).toBe(TaskType.Simple);
    expect(selector.inferTaskType('ok')).toBe(TaskType.Simple);
  });
});
