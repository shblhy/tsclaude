import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ModelSelector, TaskType } from './model_selector.js';

describe('ModelSelector', () => {
  it('should select fast model for simple tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Simple);
    assert.strictEqual(model, 'claude-3-haiku-20240307');
  });

  it('should select balanced model for standard tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Standard);
    assert.strictEqual(model, 'claude-3-5-sonnet-20241022');
  });

  it('should select powerful model for complex tasks', () => {
    const selector = new ModelSelector();
    const model = selector.select(TaskType.Complex);
    assert.strictEqual(model, 'claude-3-opus-20240229');
  });

  it('should infer task type from prompt length', () => {
    const selector = new ModelSelector();
    const shortPrompt = 'Hello';
    const longPrompt = 'a'.repeat(5000);

    assert.strictEqual(selector.inferTaskType(shortPrompt), TaskType.Simple);
    assert.strictEqual(selector.inferTaskType(longPrompt), TaskType.Complex);
  });

  it('should infer task type from keywords', () => {
    const selector = new ModelSelector();
    assert.strictEqual(
      selector.inferTaskType('analyze this complex system'),
      TaskType.Complex
    );
    assert.strictEqual(
      selector.inferTaskType('what is 2+2'),
      TaskType.Simple
    );
  });

  it('should auto-select model based on prompt', () => {
    const selector = new ModelSelector();
    const model = selector.autoSelect('analyze this complex architecture');
    assert.strictEqual(model, 'claude-3-opus-20240229');
  });

  it('should respect custom model mapping', () => {
    const selector = new ModelSelector({
      [TaskType.Simple]: 'custom-fast-model',
    });
    assert.strictEqual(selector.select(TaskType.Simple), 'custom-fast-model');
  });
});
