import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AppError, NotFoundError, ValidationError, UnauthorizedError } from './custom_errors';

describe('custom_errors', () => {
  describe('AppError', () => {
    it('should create error with message and code', () => {
      const error = new AppError('Something went wrong', 'ERR_001');

      assert.strictEqual(error.message, 'Something went wrong');
      assert.strictEqual(error.code, 'ERR_001');
      assert.ok(error instanceof Error);
    });

    it('should have stack trace', () => {
      const error = new AppError('Test error');
      assert.ok(error.stack);
    });
  });

  describe('NotFoundError', () => {
    it('should create not found error', () => {
      const error = new NotFoundError('User not found');

      assert.strictEqual(error.message, 'User not found');
      assert.strictEqual(error.code, 'NOT_FOUND');
      assert.ok(error instanceof AppError);
    });
  });

  describe('ValidationError', () => {
    it('should create validation error', () => {
      const error = new ValidationError('Invalid input');

      assert.strictEqual(error.message, 'Invalid input');
      assert.strictEqual(error.code, 'VALIDATION_ERROR');
      assert.ok(error instanceof AppError);
    });
  });

  describe('UnauthorizedError', () => {
    it('should create unauthorized error', () => {
      const error = new UnauthorizedError('Access denied');

      assert.strictEqual(error.message, 'Access denied');
      assert.strictEqual(error.code, 'UNAUTHORIZED');
      assert.ok(error instanceof AppError);
    });
  });
});
