/**
 * TDD: ApiRequestSigner
 *
 * 对应 Claude Code 的 API 请求头构建（auth header, anthropic-version 等）
 * 构建标准 Anthropic API 请求头，支持 API key 和 Bearer token 两种方式
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiRequestSigner } from './api_request_signer.js';

describe('ApiRequestSigner', () => {
  it('buildHeaders includes x-api-key for api key auth', () => {
    const signer = new ApiRequestSigner({ apiKey: 'sk-ant-test123' });
    const headers = signer.buildHeaders();
    assert.equal(headers['x-api-key'], 'sk-ant-test123');
  });

  it('buildHeaders includes anthropic-version', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    const headers = signer.buildHeaders();
    assert.ok(headers['anthropic-version']);
    assert.match(headers['anthropic-version'], /^\d{4}-\d{2}-\d{2}$/);
  });

  it('buildHeaders defaults to content-type application/json', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    const headers = signer.buildHeaders();
    assert.equal(headers['content-type'], 'application/json');
  });

  it('buildHeaders with Bearer token auth', () => {
    const signer = new ApiRequestSigner({ bearerToken: 'mytoken' });
    const headers = signer.buildHeaders();
    assert.equal(headers['authorization'], 'Bearer mytoken');
    assert.equal(headers['x-api-key'], undefined);
  });

  it('buildHeaders accepts custom anthropic-version override', () => {
    const signer = new ApiRequestSigner({
      apiKey: 'key',
      anthropicVersion: '2023-06-01',
    });
    const headers = signer.buildHeaders();
    assert.equal(headers['anthropic-version'], '2023-06-01');
  });

  it('addBetaHeader appends to anthropic-beta', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    signer.addBeta('interleaved-thinking-2025-05-14');
    const headers = signer.buildHeaders();
    assert.ok(headers['anthropic-beta']?.includes('interleaved-thinking-2025-05-14'));
  });

  it('addBetaHeader supports multiple betas comma-joined', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    signer.addBeta('beta1');
    signer.addBeta('beta2');
    const headers = signer.buildHeaders();
    assert.equal(headers['anthropic-beta'], 'beta1,beta2');
  });

  it('buildHeaders does not include anthropic-beta when no betas added', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    const headers = signer.buildHeaders();
    assert.equal(headers['anthropic-beta'], undefined);
  });

  it('isApiKeyAuth returns true for api key config', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    assert.equal(signer.isApiKeyAuth, true);
    assert.equal(signer.isBearerAuth, false);
  });

  it('isBearerAuth returns true for bearer token config', () => {
    const signer = new ApiRequestSigner({ bearerToken: 'tok' });
    assert.equal(signer.isBearerAuth, true);
    assert.equal(signer.isApiKeyAuth, false);
  });

  it('buildHeaders includes extra headers from options', () => {
    const signer = new ApiRequestSigner({
      apiKey: 'key',
      extraHeaders: { 'x-custom': 'value' },
    });
    const headers = signer.buildHeaders();
    assert.equal(headers['x-custom'], 'value');
  });

  it('clearBetas removes all beta headers', () => {
    const signer = new ApiRequestSigner({ apiKey: 'key' });
    signer.addBeta('b1');
    signer.addBeta('b2');
    signer.clearBetas();
    const headers = signer.buildHeaders();
    assert.equal(headers['anthropic-beta'], undefined);
  });
});
