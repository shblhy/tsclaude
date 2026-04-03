import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { VertexAiEndpointBuilder } from './vertex_ai_endpoint_builder.js';

describe('VertexAiEndpointBuilder', () => {
  describe('buildEndpoint', () => {
    it('builds standard endpoint with project and region', () => {
      const b = new VertexAiEndpointBuilder();
      const url = b.buildEndpoint('my-project', 'us-central1', 'claude-3-sonnet');
      assert.ok(url.includes('us-central1'));
      assert.ok(url.includes('my-project'));
      assert.ok(url.includes('claude-3-sonnet'));
    });

    it('uses aiplatform.googleapis.com domain', () => {
      const b = new VertexAiEndpointBuilder();
      const url = b.buildEndpoint('proj', 'us-east1', 'model');
      assert.ok(url.includes('aiplatform.googleapis.com'));
    });
  });

  describe('buildStreamEndpoint', () => {
    it('adds streamRawPredict path', () => {
      const b = new VertexAiEndpointBuilder();
      const url = b.buildStreamEndpoint('proj', 'us-central1', 'model');
      assert.ok(url.includes('streamRawPredict'));
    });
  });

  describe('parseProjectFromEndpoint', () => {
    it('parses project id from URL', () => {
      const b = new VertexAiEndpointBuilder();
      const url = 'https://us-central1-aiplatform.googleapis.com/v1/projects/my-project/locations/us-central1/publishers/anthropic/models/claude-3-sonnet:rawPredict';
      assert.equal(b.parseProjectFromEndpoint(url), 'my-project');
    });

    it('returns null for non-vertex URL', () => {
      const b = new VertexAiEndpointBuilder();
      assert.equal(b.parseProjectFromEndpoint('https://example.com'), null);
    });
  });

  describe('isVertexEndpoint', () => {
    it('recognizes aiplatform.googleapis.com', () => {
      const b = new VertexAiEndpointBuilder();
      assert.ok(b.isVertexEndpoint('https://us-central1-aiplatform.googleapis.com/v1'));
    });

    it('rejects non-vertex URL', () => {
      const b = new VertexAiEndpointBuilder();
      assert.ok(!b.isVertexEndpoint('https://api.anthropic.com'));
    });
  });

  describe('buildAuthHeader', () => {
    it('builds Bearer token header', () => {
      const b = new VertexAiEndpointBuilder();
      const h = b.buildAuthHeader('my-token-123');
      assert.equal(h['Authorization'], 'Bearer my-token-123');
    });
  });

  describe('getSupportedRegions', () => {
    it('returns non-empty list', () => {
      const b = new VertexAiEndpointBuilder();
      const regions = b.getSupportedRegions();
      assert.ok(regions.length > 0);
    });

    it('includes us-central1', () => {
      const b = new VertexAiEndpointBuilder();
      assert.ok(b.getSupportedRegions().includes('us-central1'));
    });
  });

  describe('buildPublisherPath', () => {
    it('builds anthropic publisher path', () => {
      const b = new VertexAiEndpointBuilder();
      const p = b.buildPublisherPath('anthropic', 'claude-3-sonnet');
      assert.equal(p, 'publishers/anthropic/models/claude-3-sonnet');
    });
  });
});
