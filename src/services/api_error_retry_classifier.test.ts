import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiErrorRetryClassifier } from './api_error_retry_classifier.js';

describe('ApiErrorRetryClassifier', () => {
  describe('isRetryable', () => {
    it('returns true for 429 Too Many Requests', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(c.isRetryable(429));
    });

    it('returns true for 503 Service Unavailable', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(c.isRetryable(503));
    });

    it('returns true for 502 Bad Gateway', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(c.isRetryable(502));
    });

    it('returns false for 400 Bad Request', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(!c.isRetryable(400));
    });

    it('returns false for 401 Unauthorized', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(!c.isRetryable(401));
    });

    it('returns false for 403 Forbidden', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(!c.isRetryable(403));
    });
  });

  describe('getRetryDelay', () => {
    it('returns positive delay for 429', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(c.getRetryDelay(429, 1) > 0);
    });

    it('increases delay with attempts', () => {
      const c = new ApiErrorRetryClassifier();
      const d1 = c.getRetryDelay(429, 1);
      const d2 = c.getRetryDelay(429, 2);
      assert.ok(d2 >= d1);
    });

    it('returns 0 for non-retryable', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.getRetryDelay(400, 1), 0);
    });
  });

  describe('getMaxAttempts', () => {
    it('returns max attempts for 429', () => {
      const c = new ApiErrorRetryClassifier();
      assert.ok(c.getMaxAttempts(429) > 0);
    });

    it('returns 1 for non-retryable errors', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.getMaxAttempts(400), 1);
    });
  });

  describe('classifyError', () => {
    it('classifies rate limit errors', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.classifyError(429), 'rate-limit');
    });

    it('classifies server errors', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.classifyError(500), 'server-error');
    });

    it('classifies auth errors', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.classifyError(401), 'auth-error');
    });

    it('classifies client errors', () => {
      const c = new ApiErrorRetryClassifier();
      assert.equal(c.classifyError(400), 'client-error');
    });
  });
});
