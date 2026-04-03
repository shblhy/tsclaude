import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NetworkProber, ProbeResult } from './network_prober.js';

describe('NetworkProber', () => {
  let prober: NetworkProber;

  beforeEach(() => {
    prober = new NetworkProber();
  });

  it('should return success for reachable URL', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const result = await prober.probe('https://api.anthropic.com', { fetch: mockFetch });
    expect(result.reachable).toBe(true);
    expect(result.statusCode).toBe(200);
  });

  it('should return failure on network error', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const result = await prober.probe('https://api.anthropic.com', { fetch: mockFetch });
    expect(result.reachable).toBe(false);
    expect(result.error).toContain('ECONNREFUSED');
  });

  it('should return failure on HTTP error status', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    const result = await prober.probe('https://api.anthropic.com', { fetch: mockFetch });
    expect(result.reachable).toBe(false);
    expect(result.statusCode).toBe(503);
  });

  it('should record latency in result', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const result = await prober.probe('https://api.anthropic.com', { fetch: mockFetch });
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('should timeout when probe exceeds limit', async () => {
    const slowFetch = vi.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve({ ok: true, status: 200 }), 5000))
    );
    const result = await prober.probe('https://api.anthropic.com', {
      fetch: slowFetch,
      timeoutMs: 50,
    });
    expect(result.reachable).toBe(false);
    expect(result.error).toContain('timeout');
  });

  it('should detect proxy from environment', () => {
    const proxy = prober.detectProxy({ HTTPS_PROXY: 'http://proxy:8080' });
    expect(proxy).toBe('http://proxy:8080');
  });

  it('should return null proxy when env not set', () => {
    const proxy = prober.detectProxy({});
    expect(proxy).toBeNull();
  });

  it('should check both HTTPS_PROXY and https_proxy (case)', () => {
    const proxy = prober.detectProxy({ https_proxy: 'http://proxy2:3128' });
    expect(proxy).toBe('http://proxy2:3128');
  });

  it('should prefer HTTPS_PROXY over https_proxy', () => {
    const proxy = prober.detectProxy({
      HTTPS_PROXY: 'http://upper:8080',
      https_proxy: 'http://lower:8080',
    });
    expect(proxy).toBe('http://upper:8080');
  });

  it('should build probe result with url field', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const result = await prober.probe('https://example.com', { fetch: mockFetch });
    expect(result.url).toBe('https://example.com');
  });
});
