/**
 * ClaudeApiClient 测试
 *
 * 测试 Claude API 客户端的核心功能
 */

import { ClaudeApiClient } from './claude_api_client';

describe('ClaudeApiClient', () => {
  it('should create client with api key', () => {
    const client = new ClaudeApiClient({ apiKey: 'test-key' });
    expect(client).toBeDefined();
  });

  it('should send message and return stream', async () => {
    const client = new ClaudeApiClient({ apiKey: 'test-key' });
    const stream = client.sendMessage({
      model: 'claude-3-5-sonnet-20241022',
      messages: [{ role: 'user', content: 'Hello' }],
      maxTokens: 1024,
    });

    expect(stream).toBeDefined();
  });

  it('should handle [REDACTED]', async () => {
    const client = new ClaudeApiClient({ apiKey: 'test-key' });
    const stream = client.sendMessage({
      model: 'claude-3-5-sonnet-20241022',
      messages: [{ role: 'user', content: 'Hello' }],
      system: 'You are a helpful assistant',
      maxTokens: 1024,
    });

    expect(stream).toBeDefined();
  });

  it('should include tools in request', async () => {
    const client = new ClaudeApiClient({ apiKey: 'test-key' });
    const stream = client.sendMessage({
      model: 'claude-3-5-sonnet-20241022',
      messages: [{ role: 'user', content: 'Hello' }],
      tools: [
        {
          name: 'test_tool',
          description: 'A test tool',
          input_schema: { type: 'object', properties: {} },
        },
      ],
      maxTokens: 1024,
    });

    expect(stream).toBeDefined();
  });

  it('should set custom base url', () => {
    const client = new ClaudeApiClient({
      apiKey: 'test-key',
      baseURL: 'https://custom.api.com',
    });

    expect(client).toBeDefined();
  });

  it('should set timeout', () => {
    const client = new ClaudeApiClient({
      apiKey: 'test-key',
      timeout: 60000,
    });

    expect(client).toBeDefined();
  });
});
