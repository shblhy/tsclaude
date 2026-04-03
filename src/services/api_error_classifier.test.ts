import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiErrorCategory,
  classifyApiError,
  getRetryAfterMs,
  formatApiError,
} from './api_error_classifier.ts';

describe('classifyApiError', () => {
  it('returns NETWORK for undefined status', () => {
    assert.equal(classifyApiError(undefined), ApiErrorCategory.NETWORK);
  });

  it('returns NETWORK for status 0', () => {
    assert.equal(classifyApiError(0), ApiErrorCategory.NETWORK);
  });

  it('returns RATE_LIMIT for 429', () => {
    assert.equal(classifyApiError(429), ApiErrorCategory.RATE_LIMIT);
  });

  it('returns AUTH for 401', () => {
    assert.equal(classifyApiError(401), ApiErrorCategory.AUTH);
  });

  it('returns AUTH for 403', () => {
    assert.equal(classifyApiError(403), ApiErrorCategory.AUTH);
  });

  it('returns OVERLOADED for 529', () => {
    assert.equal(classifyApiError(529), ApiErrorCategory.OVERLOADED);
  });

  it('returns INVALID_REQUEST for 400', () => {
    assert.equal(classifyApiError(400), ApiErrorCategory.INVALID_REQUEST);
  });

  it('returns INVALID_REQUEST for 422', () => {
    assert.equal(classifyApiError(422), ApiErrorCategory.INVALID_REQUEST);
  });

  it('returns SERVER_ERROR for 500', () => {
    assert.equal(classifyApiError(500), ApiErrorCategory.SERVER_ERROR);
  });

  it('returns SERVER_ERROR for 503', () => {
    assert.equal(classifyApiError(503), ApiErrorCategory.SERVER_ERROR);
  });

  it('returns UNKNOWN for 404', () => {
    assert.equal(classifyApiError(404), ApiErrorCategory.UNKNOWN);
  });
});

describe('getRetryAfterMs', () => {
  it('returns null for undefined', () => {
    assert.equal(getRetryAfterMs(undefined), null);
  });

  it('returns null for empty string', () => {
    assert.equal(getRetryAfterMs(''), null);
  });

  it('parses seconds to milliseconds', () => {
    assert.equal(getRetryAfterMs('30'), 30000);
  });

  it('parses fractional seconds', () => {
    assert.equal(getRetryAfterMs('1.5'), 1500);
  });

  it('parses zero seconds', () => {
    assert.equal(getRetryAfterMs('0'), 0);
  });

  it('returns null for negative seconds (past date)', () => {
    assert.equal(getRetryAfterMs('-5'), null);
  });
});

describe('formatApiError', () => {
  it('formats RATE_LIMIT with retry hint', () => {
    const msg = formatApiError(ApiErrorCategory.RATE_LIMIT, { retryAfterMs: 30000 });
    assert.ok(msg.includes('限流') || msg.includes('rate') || msg.includes('30'));
  });

  it('formats RATE_LIMIT without retry hint', () => {
    const msg = formatApiError(ApiErrorCategory.RATE_LIMIT);
    assert.ok(msg.length > 0);
  });

  it('formats AUTH error', () => {
    const msg = formatApiError(ApiErrorCategory.AUTH);
    assert.ok(msg.includes('认证') || msg.includes('auth') || msg.includes('KEY') || msg.includes('key'));
  });

  it('formats OVERLOADED error', () => {
    const msg = formatApiError(ApiErrorCategory.OVERLOADED);
    assert.ok(msg.length > 0);
  });

  it('formats NETWORK error', () => {
    const msg = formatApiError(ApiErrorCategory.NETWORK);
    assert.ok(msg.includes('网络') || msg.includes('network') || msg.includes('connect'));
  });

  it('includes detail when provided', () => {
    const msg = formatApiError(ApiErrorCategory.SERVER_ERROR, { detail: 'internal error' });
    assert.ok(msg.includes('internal error'));
  });
});
