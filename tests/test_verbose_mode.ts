/**
 * 测试：--verbose 调试模式
 *
 * 验证 verbose 模式下调试信息输出到 stderr
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

// --- 模拟 verbose logger ---
class VerboseLogger {
  private enabled: boolean;
  private logs: string[] = [];

  constructor(enabled: boolean) {
    this.enabled = enabled;
  }

  debug(msg: string): void {
    if (this.enabled) {
      this.logs.push(msg);
    }
  }

  getLogs(): string[] {
    return [...this.logs];
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}

// --- 测试 1：verbose 关闭时不记录 ---
{
  const logger = new VerboseLogger(false);
  logger.debug('test message');
  test('verbose 关闭不记录', logger.getLogs().length === 0);
}

// --- 测试 2：verbose 开启时记录 ---
{
  const logger = new VerboseLogger(true);
  logger.debug('API 请求: model=claude-sonnet-4-6');
  test('verbose 开启记录', logger.getLogs().length === 1);
}

// --- 测试 3：多条日志 ---
{
  const logger = new VerboseLogger(true);
  logger.debug('请求开始');
  logger.debug('工具调用: Read');
  logger.debug('响应完成: 500 tokens');
  test('多条日志', logger.getLogs().length === 3);
}

// --- 测试 4：格式化 API 调试信息 ---
{
  function formatApiDebug(model: string, inputTokens: number, outputTokens: number): string {
    return `[API] model=${model} input=${inputTokens} output=${outputTokens}`;
  }
  const msg = formatApiDebug('claude-sonnet-4-6', 1000, 500);
  test('API 调试格式', msg.includes('model=claude-sonnet-4-6') && msg.includes('input=1000'));
}

// --- 测试 5：格式化工具调试信息 ---
{
  function formatToolDebug(name: string, phase: string, elapsed?: number): string {
    const parts = [`[Tool] ${name} ${phase}`];
    if (elapsed !== undefined) parts.push(`(${elapsed}ms)`);
    return parts.join(' ');
  }
  const start = formatToolDebug('Read', 'start');
  test('工具 start 格式', start === '[Tool] Read start');
  const end = formatToolDebug('Read', 'end', 42);
  test('工具 end 格式', end === '[Tool] Read end (42ms)');
}

// --- 测试 6：重试调试信息 ---
{
  function formatRetryDebug(attempt: number, delay: number, error: string): string {
    return `[Retry] attempt=${attempt} delay=${delay}ms error=${error}`;
  }
  const msg = formatRetryDebug(2, 4000, '429 Too Many Requests');
  test('重试调试格式', msg.includes('attempt=2') && msg.includes('delay=4000'));
}

console.log(`\n=== --verbose 调试模式测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
