import { describe, it, expect } from 'vitest';
import {
  extractConnectionErrorDetails,
  getSSLErrorHint,
  sanitizeMessageHTML,
  formatConnectionError,
} from './connection_error_utils';

describe('extractConnectionErrorDetails', () => {
  it('null-returns-null', () => {
    expect(extractConnectionErrorDetails(null)).toBeNull();
  });
  it('string-returns-null', () => {
    expect(extractConnectionErrorDetails('error')).toBeNull();
  });
  it('error-with-code', () => {
    const err = Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' });
    const result = extractConnectionErrorDetails(err);
    expect(result).not.toBeNull();
    expect(result!.code).toBe('ETIMEDOUT');
    expect(result!.isSSLError).toBe(false);
  });
  it('ssl-error-code', () => {
    const err = Object.assign(new Error('ssl'), { code: 'CERT_HAS_EXPIRED' });
    const result = extractConnectionErrorDetails(err);
    expect(result!.isSSLError).toBe(true);
  });
  it('cause-chain-traversal', () => {
    const inner = Object.assign(new Error('root'), { code: 'ECONNREFUSED' });
    const outer = new Error('wrapper');
    (outer as any).cause = inner;
    const result = extractConnectionErrorDetails(outer);
    expect(result!.code).toBe('ECONNREFUSED');
  });
  it('plain-error-no-code-returns-null', () => {
    expect(extractConnectionErrorDetails(new Error('no code'))).toBeNull();
  });
});

describe('getSSLErrorHint', () => {
  it('ssl-error-returns-hint', () => {
    const err = Object.assign(new Error('ssl'), { code: 'CERT_HAS_EXPIRED' });
    const hint = getSSLErrorHint(err);
    expect(hint).not.toBeNull();
    expect(hint).toContain('SSL');
  });
  it('non-ssl-returns-null', () => {
    const err = Object.assign(new Error('network'), { code: 'ECONNREFUSED' });
    expect(getSSLErrorHint(err)).toBeNull();
  });
  it('no-error-returns-null', () => {
    expect(getSSLErrorHint(null)).toBeNull();
  });
});

describe('sanitizeMessageHTML', () => {
  it('non-html-unchanged', () => {
    expect(sanitizeMessageHTML('plain text error')).toBe('plain text error');
  });
  it('html-extracts-title', () => {
    const html = '<!DOCTYPE html><html><head><title>Error 503</title></head></html>';
    expect(sanitizeMessageHTML(html)).toBe('Error 503');
  });
  it('html-without-title-empty', () => {
    const html = '<html><body>Error</body></html>';
    expect(sanitizeMessageHTML(html)).toBe('');
  });
  it('html-tag-detected', () => {
    const html = '<html><title>Cloudflare Error</title></html>';
    expect(sanitizeMessageHTML(html)).toBe('Cloudflare Error');
  });
});

describe('formatConnectionError', () => {
  it('ETIMEDOUT-timeout-message', () => {
    const msg = formatConnectionError('ETIMEDOUT', false);
    expect(msg).toContain('timed out');
  });
  it('CERT_HAS_EXPIRED-ssl-message', () => {
    const msg = formatConnectionError('CERT_HAS_EXPIRED', true);
    expect(msg).toContain('expired');
  });
  it('self-signed-cert', () => {
    const msg = formatConnectionError('DEPTH_ZERO_SELF_SIGNED_CERT', true);
    expect(msg).toContain('Self-signed');
  });
  it('other-code-generic', () => {
    const msg = formatConnectionError('ECONNREFUSED', false);
    expect(msg).toContain('ECONNREFUSED');
  });
  it('hostname-mismatch', () => {
    const msg = formatConnectionError('HOSTNAME_MISMATCH', true);
    expect(msg).toContain('hostname');
  });
});
