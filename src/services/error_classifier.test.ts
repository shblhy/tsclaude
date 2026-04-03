/**
 * Tests for ErrorClassifier
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ErrorClassifier, ErrorCategory } from './error_classifier.js';

describe('ErrorClassifier', () => {
  describe('classify', () => {
    it('classifies network errors', () => {
      const c = new ErrorClassifier();
      const err = new Error('Network connection refused');
      assert.equal(c.classify(err), ErrorCategory.Network);
    });

    it('classifies timeout errors', () => {
      const c = new ErrorClassifier();
      const err = new Error('Request timed out');
      assert.equal(c.classify(err), ErrorCategory.Timeout);
    });

    it('classifies permission errors', () => {
      const c = new ErrorClassifier();
      const err = new Error('Permission denied: EACCES');
      assert.equal(c.classify(err), ErrorCategory.Permission);
    });

    it('classifies not found errors', () => {
      const c = new ErrorClassifier();
      const err = new Error('File not found: ENOENT');
      assert.equal(c.classify(err), ErrorCategory.NotFound);
    });

    it('classifies parse errors', () => {
      const c = new ErrorClassifier();
      const err = new SyntaxError('Unexpected token in JSON');
      assert.equal(c.classify(err), ErrorCategory.Parse);
    });

    it('classifies unknown errors', () => {
      const c = new ErrorClassifier();
      const err = new Error('Some random error message');
      assert.equal(c.classify(err), ErrorCategory.Unknown);
    });
  });

  describe('isRetryable', () => {
    it('network errors are retryable', () => {
      const c = new ErrorClassifier();
      assert.equal(c.isRetryable(ErrorCategory.Network), true);
    });
    it('timeout errors are retryable', () => {
      const c = new ErrorClassifier();
      assert.equal(c.isRetryable(ErrorCategory.Timeout), true);
    });
    it('permission errors are not retryable', () => {
      const c = new ErrorClassifier();
      assert.equal(c.isRetryable(ErrorCategory.Permission), false);
    });
    it('parse errors are not retryable', () => {
      const c = new ErrorClassifier();
      assert.equal(c.isRetryable(ErrorCategory.Parse), false);
    });
    it('not found errors are not retryable', () => {
      const c = new ErrorClassifier();
      assert.equal(c.isRetryable(ErrorCategory.NotFound), false);
    });
  });

  describe('getErrorMessage', () => {
    it('returns error message', () => {
      const c = new ErrorClassifier();
      const err = new Error('test message');
      assert.equal(c.getErrorMessage(err), 'test message');
    });
    it('handles non-Error objects', () => {
      const c = new ErrorClassifier();
      assert.equal(typeof c.getErrorMessage('string error'), 'string');
    });
    it('handles null', () => {
      const c = new ErrorClassifier();
      assert.equal(typeof c.getErrorMessage(null), 'string');
    });
  });
});
