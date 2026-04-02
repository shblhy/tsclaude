import { describe, it, expect } from 'vitest';
import { Template } from './template';

describe('Template', () => {
  it('should render template with variables', () => {
    const result = Template.render('Hello {{name}}!', { name: 'John' });
    expect(result).toBe('Hello John!');
  });

  it('should render multiple variables', () => {
    const result = Template.render('{{greeting}} {{name}}!', { greeting: 'Hi', name: 'Jane' });
    expect(result).toBe('Hi Jane!');
  });

  it('should handle missing variables', () => {
    const result = Template.render('Hello {{name}}!', {});
    expect(result).toBe('Hello !');
  });

  it('should render nested properties', () => {
    const result = Template.render('Hello {{user.name}}!', { user: { name: 'John' } });
    expect(result).toBe('Hello John!');
  });

  it('should compile template', () => {
    const compiled = Template.compile('Hello {{name}}!');
    expect(compiled({ name: 'John' })).toBe('Hello John!');
    expect(compiled({ name: 'Jane' })).toBe('Hello Jane!');
  });

  it('should escape HTML', () => {
    const result = Template.render('{{html}}', { html: '<script>alert("xss")</script>' }, true);
    expect(result).toContain('&lt;');
  });
});
