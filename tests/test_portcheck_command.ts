/**
 * 测试：/portcheck 命令 - 端口占用检测
 */
import * as net from 'node:net';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 解析端口参数 */
function parsePorts(arg: string): number[] {
  const ports: number[] = [];
  for (const part of arg.split(/[,\s]+/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // 范围: 3000-3005
    const rangeMatch = trimmed.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (start > 0 && end >= start && end <= 65535 && (end - start) <= 100) {
        for (let p = start; p <= end; p++) ports.push(p);
      }
      continue;
    }
    const num = parseInt(trimmed, 10);
    if (num > 0 && num <= 65535) ports.push(num);
  }
  return ports;
}

/** 检测单个端口是否开放（TCP connect） */
function checkPort(port: number, host: string = '127.0.0.1', timeoutMs: number = 1000): Promise<boolean> {
  return new Promise(resolve => {
    const socket = new net.Socket();
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.on('error', () => { socket.destroy(); resolve(false); });
    socket.connect(port, host);
  });
}

/** 常见端口服务名 */
function getServiceName(port: number): string {
  const services: Record<number, string> = {
    22: 'SSH', 80: 'HTTP', 443: 'HTTPS', 3000: 'Dev Server',
    3306: 'MySQL', 5432: 'PostgreSQL', 6379: 'Redis',
    8080: 'HTTP Alt', 8443: 'HTTPS Alt', 5000: 'Flask/Dev',
    27017: 'MongoDB', 9200: 'Elasticsearch', 8888: 'Jupyter',
    4200: 'Angular', 5173: 'Vite', 3001: 'Dev Server',
  };
  return services[port] || '';
}

/** 验证端口号 */
function isValidPort(port: number): boolean {
  return Number.isInteger(port) && port > 0 && port <= 65535;
}

// --- 测试 1：解析单个端口 ---
{
  const result = parsePorts('3000');
  test('单个端口', result.length === 1 && result[0] === 3000);
}

// --- 测试 2：解析多个端口 ---
{
  const result = parsePorts('3000, 8080, 5432');
  test('多个端口', result.length === 3);
  test('包含 3000', result.includes(3000));
  test('包含 8080', result.includes(8080));
  test('包含 5432', result.includes(5432));
}

// --- 测试 3：解析端口范围 ---
{
  const result = parsePorts('3000-3005');
  test('范围数量', result.length === 6);
  test('范围起始', result[0] === 3000);
  test('范围结束', result[5] === 3005);
}

// --- 测试 4：混合格式 ---
{
  const result = parsePorts('80 443 3000-3002');
  test('混合数量', result.length === 5);
}

// --- 测试 5：无效端口 ---
{
  const result = parsePorts('0 -1 70000 abc');
  test('过滤无效', result.length === 0);
}

// --- 测试 6：空输入 ---
{
  const result = parsePorts('');
  test('空输入', result.length === 0);
}

// --- 测试 7：服务名映射 ---
{
  test('SSH', getServiceName(22) === 'SSH');
  test('HTTP', getServiceName(80) === 'HTTP');
  test('MySQL', getServiceName(3306) === 'MySQL');
  test('PostgreSQL', getServiceName(5432) === 'PostgreSQL');
  test('Redis', getServiceName(6379) === 'Redis');
  test('未知端口', getServiceName(12345) === '');
}

// --- 测试 8：端口验证 ---
{
  test('有效 80', isValidPort(80));
  test('有效 65535', isValidPort(65535));
  test('无效 0', !isValidPort(0));
  test('无效 65536', !isValidPort(65536));
  test('无效小数', !isValidPort(3.14));
  test('无效负数', !isValidPort(-1));
}

// --- 测试 9：实际端口检测 ---
// 创建一个临时服务器来测试
async function runAsyncTests() {
  const server = net.createServer();
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const port = (server.address() as net.AddressInfo).port;

  const isOpen = await checkPort(port);
  test('已监听端口', isOpen === true);

  server.close();
  // 等待服务器完全关闭
  await new Promise(resolve => setTimeout(resolve, 100));

  const isClosed = await checkPort(port, '127.0.0.1', 500);
  test('已关闭端口', isClosed === false);

  // --- 测试 10：不存在的端口 ---
  const isOpen2 = await checkPort(59999, '127.0.0.1', 500);
  test('未监听端口', isOpen2 === false);
}

// --- 测试 11：范围限制 ---
{
  const result = parsePorts('1-200');
  test('范围超限', result.length === 0); // 超过 100 端口限制
}

// --- 测试 12：空格分隔 ---
{
  const result = parsePorts('80 443 8080');
  test('空格分隔', result.length === 3);
}

console.log(`\n=== /portcheck 命令测试 ===`);
runAsyncTests().then(() => {
  console.log(`结果: ${passed} 通过, ${failed} 失败`);
  if (failed > 0) process.exit(1);
});
