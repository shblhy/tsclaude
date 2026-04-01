/**
 * 测试：/timer 命令 - 会话计时器
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 计时器格式化 */
function formatDuration(ms: number): string {
  const secs = Math.floor(ms / 1000);
  const mins = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  if (hours > 0) return `${hours}h ${mins % 60}m ${secs % 60}s`;
  if (mins > 0) return `${mins}m ${secs % 60}s`;
  return `${secs}s`;
}

interface Lap {
  name: string;
  elapsed: number;
  timestamp: number;
}

class SessionTimer {
  private startTime: number = 0;
  private running: boolean = false;
  private elapsed: number = 0;   // 暂停时累积的毫秒数
  private laps: Lap[] = [];

  start(): void {
    if (this.running) return;
    this.startTime = Date.now();
    this.running = true;
  }

  stop(): number {
    if (!this.running) return this.elapsed;
    this.elapsed += Date.now() - this.startTime;
    this.running = false;
    return this.elapsed;
  }

  reset(): void {
    this.startTime = 0;
    this.running = false;
    this.elapsed = 0;
    this.laps = [];
  }

  getElapsed(): number {
    if (this.running) return this.elapsed + (Date.now() - this.startTime);
    return this.elapsed;
  }

  isRunning(): boolean {
    return this.running;
  }

  lap(name?: string): Lap {
    const elapsed = this.getElapsed();
    const entry: Lap = {
      name: name || `Lap ${this.laps.length + 1}`,
      elapsed,
      timestamp: Date.now(),
    };
    this.laps.push(entry);
    return entry;
  }

  getLaps(): Lap[] {
    return [...this.laps];
  }
}

// --- 测试 1：格式化时间 ---
test('秒', formatDuration(5000) === '5s');
test('分秒', formatDuration(65000) === '1m 5s');
test('时分秒', formatDuration(3665000) === '1h 1m 5s');
test('0秒', formatDuration(0) === '0s');

// --- 测试 2：开始和停止 ---
{
  const t = new SessionTimer();
  test('初始未运行', !t.isRunning());
  t.start();
  test('开始后运行', t.isRunning());
  // 等待很短时间
  const start = Date.now();
  while (Date.now() - start < 10) {} // busy wait 10ms
  t.stop();
  test('停止后不运行', !t.isRunning());
  test('有经过时间', t.getElapsed() >= 10);
}

// --- 测试 3：暂停恢复 ---
{
  const t = new SessionTimer();
  t.start();
  const start = Date.now();
  while (Date.now() - start < 10) {}
  t.stop();
  const e1 = t.getElapsed();
  // 暂停期间不增加
  const start2 = Date.now();
  while (Date.now() - start2 < 10) {}
  test('暂停期间不增加', t.getElapsed() === e1);
  // 恢复
  t.start();
  const start3 = Date.now();
  while (Date.now() - start3 < 10) {}
  t.stop();
  test('恢复后累加', t.getElapsed() > e1);
}

// --- 测试 4：重置 ---
{
  const t = new SessionTimer();
  t.start();
  const start = Date.now();
  while (Date.now() - start < 10) {}
  t.stop();
  t.reset();
  test('重置后为0', t.getElapsed() === 0);
  test('重置后未运行', !t.isRunning());
}

// --- 测试 5：Lap ---
{
  const t = new SessionTimer();
  t.start();
  const start = Date.now();
  while (Date.now() - start < 10) {}
  const lap1 = t.lap('first');
  test('Lap 名称', lap1.name === 'first');
  test('Lap 经过时间', lap1.elapsed >= 10);
  const lap2 = t.lap();
  test('自动命名', lap2.name === 'Lap 2');
  test('Laps 数量', t.getLaps().length === 2);
}

// --- 测试 6：重复 start 无效 ---
{
  const t = new SessionTimer();
  t.start();
  const start = Date.now();
  while (Date.now() - start < 10) {}
  t.start(); // 重复调用
  t.stop();
  test('重复 start 不重置', t.getElapsed() >= 10);
}

console.log(`\n=== /timer 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
