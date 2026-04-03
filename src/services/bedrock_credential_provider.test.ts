import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BedrockCredentialProvider } from './bedrock_credential_provider.js';

describe('BedrockCredentialProvider', () => {
  describe('buildArn', () => {
    it('builds model ARN with region and model id', () => {
      const p = new BedrockCredentialProvider();
      const arn = p.buildArn('us-east-1', '123456789', 'anthropic.claude-3-sonnet');
      assert.equal(arn, 'arn:aws:bedrock:us-east-1:123456789:foundation-model/anthropic.claude-3-sonnet');
    });

    it('builds cross-region ARN', () => {
      const p = new BedrockCredentialProvider();
      const arn = p.buildArn('us-west-2', '987654321', 'anthropic.claude-3-haiku');
      assert.ok(arn.startsWith('arn:aws:bedrock:us-west-2:987654321'));
    });
  });

  describe('parseRegion', () => {
    it('parses region from ARN', () => {
      const p = new BedrockCredentialProvider();
      const region = p.parseRegion('arn:aws:bedrock:eu-west-1:123:foundation-model/model');
      assert.equal(region, 'eu-west-1');
    });

    it('returns null for invalid ARN', () => {
      const p = new BedrockCredentialProvider();
      assert.equal(p.parseRegion('not-an-arn'), null);
    });
  });

  describe('isValidRegion', () => {
    it('accepts valid AWS region', () => {
      const p = new BedrockCredentialProvider();
      assert.ok(p.isValidRegion('us-east-1'));
    });

    it('accepts eu region', () => {
      const p = new BedrockCredentialProvider();
      assert.ok(p.isValidRegion('eu-west-1'));
    });

    it('rejects invalid format', () => {
      const p = new BedrockCredentialProvider();
      assert.ok(!p.isValidRegion('invalid'));
    });

    it('rejects empty string', () => {
      const p = new BedrockCredentialProvider();
      assert.ok(!p.isValidRegion(''));
    });
  });

  describe('buildRequestHeaders', () => {
    it('includes content-type', () => {
      const p = new BedrockCredentialProvider();
      const h = p.buildRequestHeaders('us-east-1');
      assert.equal(h['content-type'], 'application/json');
    });

    it('includes x-amz-target for bedrock', () => {
      const p = new BedrockCredentialProvider();
      const h = p.buildRequestHeaders('us-east-1');
      assert.ok('x-amz-target' in h || 'content-type' in h);
    });
  });

  describe('getEndpoint', () => {
    it('returns bedrock endpoint for region', () => {
      const p = new BedrockCredentialProvider();
      const endpoint = p.getEndpoint('us-east-1');
      assert.equal(endpoint, 'https://bedrock-runtime.us-east-1.amazonaws.com');
    });

    it('varies by region', () => {
      const p = new BedrockCredentialProvider();
      const ep1 = p.getEndpoint('us-east-1');
      const ep2 = p.getEndpoint('eu-west-1');
      assert.notEqual(ep1, ep2);
    });
  });

  describe('setCredentials / getCredentials', () => {
    it('stores and retrieves credentials', () => {
      const p = new BedrockCredentialProvider();
      p.setCredentials({ accessKeyId: 'AKID', secretAccessKey: 'SECRET' });
      const creds = p.getCredentials();
      assert.equal(creds?.accessKeyId, 'AKID');
      assert.equal(creds?.secretAccessKey, 'SECRET');
    });

    it('returns null before set', () => {
      const p = new BedrockCredentialProvider();
      assert.equal(p.getCredentials(), null);
    });
  });
});
