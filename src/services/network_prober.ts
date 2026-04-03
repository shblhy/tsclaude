/**
 * NetworkProber - 网络连通性探测
 *
 * 检测外部服务可达性，支持超时控制和代理检测
 */

export interface ProbeResult {
  url: string;
  reachable: boolean;
  statusCode?: number;
  latencyMs: number;
  error?: string;
}

export interface ProbeOptions {
  fetch?: (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number }>;
  timeoutMs?: number;
}

export class NetworkProber {
  async probe(url: string, options: ProbeOptions = {}): Promise<ProbeResult> {
    const { fetch: fetchFn = globalThis.fetch, timeoutMs = 5000 } = options;
    const start = Date.now();

    try {
      const controller = new AbortController();

      // Race between fetch and timeout
      const fetchPromise = fetchFn(url, { signal: controller.signal } as RequestInit);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => {
          controller.abort();
          reject(new Error('probe timeout'));
        }, timeoutMs)
      );

      const response = await Promise.race([fetchPromise, timeoutPromise]);
      const latencyMs = Date.now() - start;

      if (!response.ok) {
        return { url, reachable: false, statusCode: response.status, latencyMs };
      }

      return { url, reachable: true, statusCode: response.status, latencyMs };
    } catch (err: unknown) {
      const latencyMs = Date.now() - start;
      const message = err instanceof Error ? err.message : String(err);
      const isTimeout = message.includes('timeout') || message.includes('abort') || message.includes('Abort');
      return {
        url,
        reachable: false,
        latencyMs,
        error: isTimeout ? 'probe timeout' : message,
      };
    }
  }

  detectProxy(env: Record<string, string | undefined>): string | null {
    return env['HTTPS_PROXY'] ?? env['https_proxy'] ?? null;
  }
}
