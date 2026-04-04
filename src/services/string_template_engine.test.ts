import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StringTemplateEngine } from './string_template_engine.ts';

describe('StringTemplateEngine', () => {
  it('replaces simple variables', () => {
    const engine = new StringTemplateEngine();
    const result = engine.render('Hello, {{name}}!', { name: 'World' });
    assert.equal(result, 'Hello, World!');
  });

  it('replaces multiple variables', () => {
    const engine = new StringTemplateEngine();
    const result = engine.render('{{greeting}}, {{name}}!', { greeting: 'Hi', name: 'Alice' });
    assert.equal(result, 'Hi, Alice!');
  });

  it('leaves unknown variables as empty string', () => {
    const engine = new StringTemplateEngine();
    const result = engine.render('Hello, {{unknown}}!', {});
    assert.equal(result, 'Hello, !');
  });

  it('supports nested property access', () => {
    const engine = new StringTemplateEngine();
    const result = engine.render('{{user.name}} is {{user.age}}', { user: { name: 'Bob', age: 30 } });
    assert.equal(result, 'Bob is 30');
  });

  it('compiles template for reuse', () => {
    const engine = new StringTemplateEngine();
    const compiled = engine.compile('Price: {{amount}} {{currency}}');
    assert.equal(compiled({ amount: 10, currency: 'USD' }), 'Price: 10 USD');
    assert.equal(compiled({ amount: 20, currency: 'EUR' }), 'Price: 20 EUR');
  });

  it('handles template with no variables', () => {
    const engine = new StringTemplateEngine();
    const result = engine.render('static text', {});
    assert.equal(result, 'static text');
  });
});
