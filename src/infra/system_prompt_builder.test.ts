import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { SystemPromptBuilder } from './system_prompt_builder.js';

describe('SystemPromptBuilder', () => {
  it('should build basic prompt', () => {
    const builder = new SystemPromptBuilder();
    builder.addInstruction('Test instruction');
    const prompt = builder.build();

    assert.ok(typeof prompt === 'string');
  });

  it('should add custom instructions', () => {
    const builder = new SystemPromptBuilder();
    builder.addInstruction('You are a helpful assistant');
    builder.addInstruction('Always be concise');

    const prompt = builder.build();
    assert.ok(prompt.includes('helpful assistant'));
    assert.ok(prompt.includes('concise'));
  });

  it('should add context sections', () => {
    const builder = new SystemPromptBuilder();
    builder.addContext('cwd', '/home/user/project');
    builder.addContext('date', '2024-01-01');

    const prompt = builder.build();
    assert.ok(prompt.includes('/home/user/project'));
    assert.ok(prompt.includes('2024-01-01'));
  });

  it('should add tool descriptions', () => {
    const builder = new SystemPromptBuilder();
    builder.addTool({
      name: 'Read',
      description: 'Read a file',
      parameters: { path: 'string' }
    });

    const prompt = builder.build();
    assert.ok(prompt.includes('Read'));
    assert.ok(prompt.includes('Read a file'));
  });

  it('should clear all content', () => {
    const builder = new SystemPromptBuilder();
    builder.addInstruction('Test');
    builder.addContext('key', 'value');
    builder.clear();

    const prompt = builder.build();
    assert.ok(prompt.length === 0 || !prompt.includes('Test'));
  });

  it('should support template variables', () => {
    const builder = new SystemPromptBuilder();
    builder.setTemplate('Hello {{name}}, today is {{date}}');
    builder.setVariable('name', 'Alice');
    builder.setVariable('date', '2024-01-01');

    const prompt = builder.build();
    assert.ok(prompt.includes('Hello Alice'));
    assert.ok(prompt.includes('today is 2024-01-01'));
  });

  it('should build structured sections', () => {
    const builder = new SystemPromptBuilder();
    builder.addSection('Environment', 'OS: Linux\nShell: bash');
    builder.addSection('Task', 'Help the user with coding');

    const prompt = builder.build();
    assert.ok(prompt.includes('Environment'));
    assert.ok(prompt.includes('Task'));
  });
});
