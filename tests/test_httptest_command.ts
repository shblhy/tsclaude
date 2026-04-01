/**
 * 测试：/httptest 命令 - HTTP 请求测试
 */
import * as http from 'node:http';
import * as url from 'node:url';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 解析 HTTP 请求参数 */
function parseHttpArgs(arg: string): {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | null;
} | null {
  if (!arg.trim()) return null;

  const parts = arg.trim().split(/\s+/);
  let method = 'GET';
  let targetUrl = '';
  const headers: Record<string, string> = {};
  let body: string | null = null;

  // 第一个参数：如果是 HTTP 方法就用它，否则默认 GET
  const methods = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']);
  if (methods.has(parts[0].toUpperCase())) {
    method = parts[0].toUpperCase();
    parts.shift();
  }

  // 下一个参数是 URL
  if (parts.length === 0) return null;
  targetUrl = parts.shift()!;

  // 自动补全 http://
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'http://' + targetUrl;
  }

  // 剩余参数解析 -H "key: value" 和 -d "body"
  let i = 0;
  while (i < parts.length) {
    if (parts[i] === '-H' && i + 1 < parts.length) {
      i++;
      // 合并引号内的内容
      let headerStr = parts[i];
      if (headerStr.startsWith('"')) {
        while (!headerStr.endsWith('"') && i + 1 < parts.length) {
          i++;
          headerStr += ' ' + parts[i];
        }
        headerStr = headerStr.replace(/^"|"$/g, '');
      }
      const colonIdx = headerStr.indexOf(':');
      if (colonIdx > 0) {
        headers[headerStr.slice(0, colonIdx).trim()] = headerStr.slice(colonIdx + 1).trim();
      }
    } else if (parts[i] === '-d' && i + 1 < parts.length) {
      i++;
      let bodyStr = parts[i];
      if (bodyStr.startsWith('"')) {
        while (!bodyStr.endsWith('"') && i + 1 < parts.length) {
          i++;
          bodyStr += ' ' + parts[i];
        }
        bodyStr = bodyStr.replace(/^"|"$/g, '');
      }
      body = bodyStr;
      if (method === 'GET') method = 'POST';
    }
    i++;
  }

  return { method, url: targetUrl, headers, body };
}

/** 格式化响应大小 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** 格式化耗时 */
function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/** 获取状态码描述 */
function getStatusText(code: number): string {
  const texts: Record<number, string> = {
    200: 'OK', 201: 'Created', 204: 'No Content',
    301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified',
    400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
    404: 'Not Found', 405: 'Method Not Allowed',
    500: 'Internal Server Error', 502: 'Bad Gateway',
    503: 'Service Unavailable',
  };
  return texts[code] || '';
}

/** 获取状态码颜色标识 */
function getStatusCategory(code: number): 'success' | 'redirect' | 'client_error' | 'server_error' | 'info' {
  if (code >= 500) return 'server_error';
  if (code >= 400) return 'client_error';
  if (code >= 300) return 'redirect';
  if (code >= 200) return 'success';
  return 'info';
}

// --- 测试 1：基本 GET 解析 ---
{
  const r = parseHttpArgs('http://localhost:3000/api');
  test('GET URL', r?.url === 'http://localhost:3000/api');
  test('GET 方法', r?.method === 'GET');
  test('GET 无 body', r?.body === null);
}

// --- 测试 2：显式方法 ---
{
  const r = parseHttpArgs('POST http://localhost:3000/api');
  test('POST 方法', r?.method === 'POST');
  test('POST URL', r?.url === 'http://localhost:3000/api');
}

// --- 测试 3：自动补全 http ---
{
  const r = parseHttpArgs('localhost:3000');
  test('自动 http', r?.url === 'http://localhost:3000');
}

// --- 测试 4：空输入 ---
{
  const r = parseHttpArgs('');
  test('空输入', r === null);
}

// --- 测试 5：只有方法 ---
{
  const r = parseHttpArgs('GET');
  test('只有方法', r === null);
}

// --- 测试 6：带 -d 自动切 POST ---
{
  const r = parseHttpArgs('http://localhost -d "hello"');
  test('-d 自动 POST', r?.method === 'POST');
  test('-d body', r?.body === 'hello');
}

// --- 测试 7：显式 PUT + body ---
{
  const r = parseHttpArgs('PUT http://localhost -d "data"');
  test('PUT 保持', r?.method === 'PUT');
  test('PUT body', r?.body === 'data');
}

// --- 测试 8：所有方法 ---
{
  for (const m of ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']) {
    const r = parseHttpArgs(`${m} http://localhost`);
    test(`${m} 方法`, r?.method === m);
  }
}

// --- 测试 9：格式化大小 ---
{
  test('B', formatSize(500) === '500 B');
  test('KB', formatSize(2048) === '2.0 KB');
  test('MB', formatSize(1048576) === '1.0 MB');
}

// --- 测试 10：格式化耗时 ---
{
  test('ms', formatDuration(150) === '150ms');
  test('s', formatDuration(2500) === '2.50s');
}

// --- 测试 11：状态码 ---
{
  test('200 OK', getStatusText(200) === 'OK');
  test('404 NF', getStatusText(404) === 'Not Found');
  test('500 ISE', getStatusText(500) === 'Internal Server Error');
  test('未知状态', getStatusText(999) === '');
}

// --- 测试 12：状态分类 ---
{
  test('2xx 成功', getStatusCategory(200) === 'success');
  test('3xx 重定向', getStatusCategory(301) === 'redirect');
  test('4xx 客户端', getStatusCategory(404) === 'client_error');
  test('5xx 服务端', getStatusCategory(500) === 'server_error');
  test('1xx 信息', getStatusCategory(100) === 'info');
}

// --- 测试 13：HTTPS URL ---
{
  const r = parseHttpArgs('https://api.example.com/v1');
  test('HTTPS 保留', r?.url === 'https://api.example.com/v1');
}

// --- 测试 14：小写方法 ---
{
  const r = parseHttpArgs('post http://localhost');
  test('小写方法', r?.method === 'POST');
}

// --- 测试 15：实际 HTTP 请求（本地服务器） ---
async function runAsyncTests() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ method: req.method, url: req.url }));
  });

  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as any).port;

  // 简单 GET 请求
  const response = await new Promise<{ statusCode: number; body: string }>((resolve) => {
    http.get(`http://127.0.0.1:${port}/test`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode!, body: data }));
    });
  });

  test('HTTP 200', response.statusCode === 200);
  const body = JSON.parse(response.body);
  test('响应 JSON', body.method === 'GET' && body.url === '/test');

  server.close();
}

runAsyncTests().then(() => {
  console.log(`\n=== /httptest 命令测试 ===`);
  console.log(`结果: ${passed} 通过, ${failed} 失败`);
  if (failed > 0) process.exit(1);
});
