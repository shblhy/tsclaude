/**
 * ErrorDisplay 测试
 *
 * 测试错误信息展示组件
 */

import { ErrorDisplay } from './error_display';

describe('ErrorDisplay', () => {
  it('should create display', () => {
    const display = new ErrorDisplay();
    expect(display).toBeDefined();
  });

  it('should format simple error', () => {
    const display = new ErrorDisplay();
    const output = display.format(new Error('Test error'));

    expect(output).toContain('Test error');
  });

  it('should format error with code', () => {
    const display = new ErrorDisplay();
    const error: any = new Error('API error');
    error.code = 'API_ERROR';

    const output = display.format(error);

    expect(output).toContain('API_ERROR');
    expect(output).toContain('API error');
  });

  it('should format error with status', () => {
    const display = new ErrorDisplay();
    const error: any = new Error('HTTP error');
    error.status = 404;

    const output = display.format(error);

    expect(output).toContain('404');
  });

  it('should show stack trace when enabled', () => {
    const display = new ErrorDisplay({ showStack: true });
    const error = new Error('Test error');

    const output = display.format(error);

    expect(output).toContain('Test error');
  });

  it('should format validation error', () => {
    const display = new ErrorDisplay();
    const error: any = new Error('Validation failed');
    error.type = 'validation';
    error.details = { field: 'email', message: 'Invalid format' };

    const output = display.format(error);

    expect(output).toContain('Validation failed');
  });

  it('should format network error', () => {
    const display = new ErrorDisplay();
    const error: any = new Error('Network error');
    error.type = 'network';

    const output = display.format(error);

    expect(output).toContain('Network error');
  });

  it('should format with custom prefix', () => {
    const display = new ErrorDisplay({ prefix: 'ERROR:' });
    const output = display.format(new Error('Test'));

    expect(output).toContain('ERROR:');
  });

  it('should format multiple errors', () => {
    const display = new ErrorDisplay();
    const errors = [
      new Error('Error 1'),
      new Error('Error 2'),
    ];

    const output = display.formatMultiple(errors);

    expect(output).toContain('Error 1');
    expect(output).toContain('Error 2');
  });
});
