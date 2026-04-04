import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StringTemplate } from './string_template.ts';

describe('StringTemplate', () => {
  it('should interpolate simple variables', () => {
    const tpl = new StringTemplate('Hello, {{name}}!');
    assert.equal(tpl.render({ name: 'World' }), 'Hello, World!');
  });

  it('should replace multiple occurrences of same variable', () => {
    const tpl = new StringTemplate('{{x}} + {{x}} = ?');
    assert.equal(tpl.render({ x: '1' }), '1 + 1 = ?');
  });

  it('should handle multiple different variables', () => {
    const tpl = new StringTemplate('{{first}} {{last}} is {{age}} years old');
    const result = tpl.render({ first: 'John', last: 'Doe', age: '30' });
    assert.equal(result, 'John Doe is 30 years old');
  });

  it('should leave unmatched placeholders as-is', () => {
    const tpl = new StringTemplate('Hello {{name}}, you are {{title}}');
    assert.equal(tpl.render({ name: 'Alice' }), 'Hello Alice, you are {{title}}');
  });

  it('should return template unchanged when no variables', () => {
    const tpl = new StringTemplate('no variables here');
    assert.equal(tpl.render({}), 'no variables here');
  });

  it('should support numeric values', () => {
    const tpl = new StringTemplate('Count: {{count}}');
    assert.equal(tpl.render({ count: 42 }), 'Count: 42');
  });

  it('should compile static factory method', () => {
    const render = StringTemplate.compile('Hi {{who}}');
    assert.equal(render({ who: 'there' }), 'Hi there');
  });
});
