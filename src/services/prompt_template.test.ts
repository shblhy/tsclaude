import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PromptTemplate } from './prompt_template.js';

describe('PromptTemplate', () => {
  it('should render simple template', () => {
    const template = new PromptTemplate('Hello {{name}}!');
    const result = template.render({ name: 'World' });
    assert.strictEqual(result, 'Hello World!');
  });

  it('should render multiple variables', () => {
    const template = new PromptTemplate('{{greeting}} {{name}}, you are {{age}} years old');
    const result = template.render({ greeting: 'Hi', name: 'Alice', age: '25' });
    assert.strictEqual(result, 'Hi Alice, you are 25 years old');
  });

  it('should handle missing variables', () => {
    const template = new PromptTemplate('Hello {{name}}!');
    const result = template.render({});
    assert.strictEqual(result, 'Hello !');
  });

  it('should support default values', () => {
    const template = new PromptTemplate('Hello {{name|Guest}}!');
    const result = template.render({});
    assert.strictEqual(result, 'Hello Guest!');
  });

  it('should override default values', () => {
    const template = new PromptTemplate('Hello {{name|Guest}}!');
    const result = template.render({ name: 'Alice' });
    assert.strictEqual(result, 'Hello Alice!');
  });

  it('should support conditional rendering', () => {
    const template1 = new PromptTemplate('{{#if admin}}Admin{{/if}}');
    const template2 = new PromptTemplate('{{#if admin}}Admin{{/if}}');

    assert.strictEqual(template1.render({ admin: 'true' }), 'Admin');
    assert.strictEqual(template2.render({}), '');
  });

  it('should extract variables', () => {
    const template = new PromptTemplate('Hello {{name}}, you are {{age}} years old');
    const vars = template.variables();

    assert.deepStrictEqual(vars, ['age', 'name']);
  });

  it('should get template string', () => {
    const templateStr = 'Hello {{name}}!';
    const template = new PromptTemplate(templateStr);

    assert.strictEqual(template.getTemplate(), templateStr);
  });

  it('should compile and reuse template', () => {
    const template = new PromptTemplate('Hello {{name}}!');

    assert.strictEqual(template.render({ name: 'Alice' }), 'Hello Alice!');
    assert.strictEqual(template.render({ name: 'Bob' }), 'Hello Bob!');
  });
});
