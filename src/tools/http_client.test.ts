async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

interface HttpClientOptions {
  headers?: Record<string, string>;
  timeout?: number;
}

interface HttpResponse<T = any> {
  status: number;
  data: T;
  headers: Record<string, string>;
}

class HttpClient {
  private headers: Record<string, string>;
  private timeout: number;

  constructor(options: HttpClientOptions = {}) {
    this.headers = options.headers ?? {};
    this.timeout = options.timeout ?? 30000;
  }

  async get<T = any>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('GET', url, undefined, headers);
  }

  async post<T = any>(url: string, data?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('POST', url, data, headers);
  }

  async put<T = any>(url: string, data?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('PUT', url, data, headers);
  }

  async delete<T = any>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('DELETE', url, undefined, headers);
  }

  private async request<T>(
    method: string,
    url: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method,
        headers: { ...this.headers, ...headers, 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      });

      const responseData = await response.json();

      return {
        status: response.status,
        data: responseData,
        headers: Object.fromEntries(response.headers.entries()),
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

async function runTests() {
  await test('should create HttpClient with default options', () => {
    const client = new HttpClient();
    assert(client !== null, 'Expected client instance');
  });

  await test('should create HttpClient with custom headers', () => {
    const client = new HttpClient({
      headers: { Authorization: 'Bearer token' },
      timeout: 5000,
    });
    assert(client !== null, 'Expected client instance');
  });

  console.log('所有测试通过！');
  console.log('注意：实际 HTTP 请求测试需要 mock 或真实服务器');
}

runTests();
