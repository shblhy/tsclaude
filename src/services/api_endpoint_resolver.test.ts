/**
 * TDD: ApiEndpointResolver - API 端点解析器
 *
 * 对应 Claude Code 支持的四种部署路径：
 * - Direct: api.anthropic.com（默认）
 * - Bedrock: <region>.bedrock-runtime.amazonaws.com
 * - Vertex: <region>-aiplatform.googleapis.com
 * - Foundry: 自定义企业 endpoint
 *
 * 功能：
 * - 根据部署类型和配置解析出完整的 API base URL
 * - 验证端点格式
 * - 提取 provider 类型
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiEndpointResolver, ApiProvider } from './api_endpoint_resolver.js';

describe('ApiEndpointResolver', () => {
  describe('resolve direct Anthropic endpoint', () => {
    it('returns default Anthropic URL', () => {
      const resolver = new ApiEndpointResolver({ provider: ApiProvider.Anthropic });
      assert.equal(resolver.resolve(), 'https://api.anthropic.com');
    });

    it('returns custom Anthropic base URL', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Anthropic,
        baseUrl: 'https://custom.anthropic.com',
      });
      assert.equal(resolver.resolve(), 'https://custom.anthropic.com');
    });
  });

  describe('resolve Bedrock endpoint', () => {
    it('resolves Bedrock URL for us-east-1', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Bedrock,
        region: 'us-east-1',
      });
      const url = resolver.resolve();
      assert.ok(url.includes('us-east-1'));
      assert.ok(url.includes('bedrock'));
    });

    it('resolves Bedrock URL for eu-west-1', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Bedrock,
        region: 'eu-west-1',
      });
      const url = resolver.resolve();
      assert.ok(url.includes('eu-west-1'));
    });

    it('throws when Bedrock missing region', () => {
      const resolver = new ApiEndpointResolver({ provider: ApiProvider.Bedrock });
      assert.throws(() => resolver.resolve(), /region/i);
    });
  });

  describe('resolve Vertex endpoint', () => {
    it('resolves Vertex URL for us-central1', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Vertex,
        region: 'us-central1',
        projectId: 'my-project',
      });
      const url = resolver.resolve();
      assert.ok(url.includes('aiplatform.googleapis.com'));
      assert.ok(url.includes('us-central1'));
    });

    it('throws when Vertex missing projectId', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Vertex,
        region: 'us-central1',
      });
      assert.throws(() => resolver.resolve(), /projectId/i);
    });
  });

  describe('resolve Foundry endpoint', () => {
    it('returns custom foundry base URL', () => {
      const resolver = new ApiEndpointResolver({
        provider: ApiProvider.Foundry,
        baseUrl: 'https://enterprise.example.com/api',
      });
      assert.equal(resolver.resolve(), 'https://enterprise.example.com/api');
    });

    it('throws when Foundry missing baseUrl', () => {
      const resolver = new ApiEndpointResolver({ provider: ApiProvider.Foundry });
      assert.throws(() => resolver.resolve(), /baseUrl/i);
    });
  });

  describe('provider detection', () => {
    it('detects provider from Anthropic URL', () => {
      const provider = ApiEndpointResolver.detectProvider('https://api.anthropic.com');
      assert.equal(provider, ApiProvider.Anthropic);
    });

    it('detects provider from Bedrock URL', () => {
      const provider = ApiEndpointResolver.detectProvider(
        'https://us-east-1.bedrock-runtime.amazonaws.com',
      );
      assert.equal(provider, ApiProvider.Bedrock);
    });

    it('detects provider from Vertex URL', () => {
      const provider = ApiEndpointResolver.detectProvider(
        'https://us-central1-aiplatform.googleapis.com',
      );
      assert.equal(provider, ApiProvider.Vertex);
    });

    it('returns unknown for unrecognized URL', () => {
      const provider = ApiEndpointResolver.detectProvider('https://custom.example.com');
      assert.equal(provider, ApiProvider.Foundry);
    });
  });

  describe('validate', () => {
    it('validates HTTPS URL as valid', () => {
      assert.equal(ApiEndpointResolver.validate('https://api.anthropic.com'), true);
    });

    it('rejects HTTP URL', () => {
      assert.equal(ApiEndpointResolver.validate('http://insecure.com'), false);
    });

    it('rejects empty string', () => {
      assert.equal(ApiEndpointResolver.validate(''), false);
    });

    it('rejects non-URL string', () => {
      assert.equal(ApiEndpointResolver.validate('not-a-url'), false);
    });
  });
});
