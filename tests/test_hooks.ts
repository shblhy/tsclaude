// Hooks 系统测试
// 运行方式：npx tsx tests/test_hooks.ts
//
// 对应 Claude Code 的 hooks 机制：
// 用户可在 settings.json 中配置 shell 命令，在特定事件时自动执行
// 事件类型：PreToolUse, PostToolUse, Notification, Stop

import { mkdtempSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  HooksEngine,
  type HooksConfig,
  type HookEvent,
  type HookResult,
} from '../src/infra/hooks.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-hooks-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

(async () => {
// ============================================================
// Test 1: 空配置不报错
// ============================================================
{
  const engine = new HooksEngine({});
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: { command: 'ls' } });
  assert('空配置-无结果', results.length === 0);
}

// ============================================================
// Test 2: PreToolUse hook 执行
// ============================================================
{
  const marker = join(tmpDir, 'pre_tool_marker.txt');
  const config: HooksConfig = {
    PreToolUse: [
      { command: `echo "pre-tool" > "${marker}"` },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: { command: 'git status' } });
  assert('PreToolUse-执行成功', results.length === 1);
  assert('PreToolUse-exitCode=0', results[0].exitCode === 0);
  assert('PreToolUse-文件已创建', existsSync(marker));
  assert('PreToolUse-文件内容', readFileSync(marker, 'utf-8').trim() === 'pre-tool');
}

// ============================================================
// Test 3: PostToolUse hook 执行
// ============================================================
{
  const marker = join(tmpDir, 'post_tool_marker.txt');
  const config: HooksConfig = {
    PostToolUse: [
      { command: `echo "post-tool" > "${marker}"` },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PostToolUse', {
    tool: 'Bash',
    input: { command: 'git log' },
    output: 'some output',
  });
  assert('PostToolUse-执行成功', results.length === 1);
  assert('PostToolUse-exitCode=0', results[0].exitCode === 0);
}

// ============================================================
// Test 4: hook 通过环境变量接收事件数据
// ============================================================
{
  const envFile = join(tmpDir, 'env_dump.txt');
  const config: HooksConfig = {
    PreToolUse: [
      { command: `echo "$HOOK_EVENT|$HOOK_TOOL_NAME" > "${envFile}"` },
    ],
  };
  const engine = new HooksEngine(config);
  await engine.run('PreToolUse', { tool: 'Read', input: { file_path: '/tmp/a.txt' } });
  const content = readFileSync(envFile, 'utf-8').trim();
  assert('环境变量-HOOK_EVENT', content.startsWith('PreToolUse'));
  assert('环境变量-HOOK_TOOL_NAME', content.includes('Read'));
}

// ============================================================
// Test 5: hook 返回非零退出码表示阻止
// ============================================================
{
  const config: HooksConfig = {
    PreToolUse: [
      { command: 'exit 2' },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: { command: 'rm -rf /' } });
  assert('阻止-exitCode=2', results[0].exitCode === 2);
  assert('阻止-blocked标记', results[0].blocked === true);
}

// ============================================================
// Test 6: 多个 hooks 按顺序执行
// ============================================================
{
  const orderFile = join(tmpDir, 'order.txt');
  const config: HooksConfig = {
    PreToolUse: [
      { command: `echo "first" >> "${orderFile}"` },
      { command: `echo "second" >> "${orderFile}"` },
      { command: `echo "third" >> "${orderFile}"` },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  assert('多hook-全部执行', results.length === 3);
  const lines = readFileSync(orderFile, 'utf-8').trim().split('\n');
  assert('多hook-顺序正确', lines[0] === 'first' && lines[1] === 'second' && lines[2] === 'third');
}

// ============================================================
// Test 7: hook 超时处理
// ============================================================
{
  const config: HooksConfig = {
    PreToolUse: [
      { command: 'sleep 10', timeout: 500 },
    ],
  };
  const engine = new HooksEngine(config);
  const start = Date.now();
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  const elapsed = Date.now() - start;
  assert('超时-在合理时间内返回', elapsed < 3000);
  assert('超时-标记timedOut', results[0].timedOut === true);
}

// ============================================================
// Test 8: hook 带 matcher（只对特定工具触发）
// ============================================================
{
  const marker = join(tmpDir, 'matcher_marker.txt');
  // 清理
  if (existsSync(marker)) rmSync(marker);

  const config: HooksConfig = {
    PreToolUse: [
      { command: `echo "matched" > "${marker}"`, matcher: { toolName: 'Bash' } },
    ],
  };
  const engine = new HooksEngine(config);

  // 不匹配的工具 → 不触发
  await engine.run('PreToolUse', { tool: 'Read', input: {} });
  assert('matcher-不匹配不触发', !existsSync(marker));

  // 匹配的工具 → 触发
  await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  assert('matcher-匹配触发', existsSync(marker));
}

// ============================================================
// Test 9: Notification 事件
// ============================================================
{
  const marker = join(tmpDir, 'notify_marker.txt');
  const config: HooksConfig = {
    Notification: [
      { command: `echo "$HOOK_MESSAGE" > "${marker}"` },
    ],
  };
  const engine = new HooksEngine(config);
  await engine.run('Notification', { message: 'task completed' });
  assert('Notification-执行', existsSync(marker));
  assert('Notification-消息传递', readFileSync(marker, 'utf-8').trim() === 'task completed');
}

// ============================================================
// Test 10: Stop 事件
// ============================================================
{
  const marker = join(tmpDir, 'stop_marker.txt');
  const config: HooksConfig = {
    Stop: [
      { command: `echo "stopped" > "${marker}"` },
    ],
  };
  const engine = new HooksEngine(config);
  await engine.run('Stop', { reason: 'end_turn' });
  assert('Stop-执行', existsSync(marker));
}

// ============================================================
// Test 11: hook stdout 被捕获
// ============================================================
{
  const config: HooksConfig = {
    PreToolUse: [
      { command: 'echo "hello from hook"' },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  assert('stdout-捕获', results[0].stdout?.trim() === 'hello from hook');
}

// ============================================================
// Test 12: hook stderr 被捕获
// ============================================================
{
  const config: HooksConfig = {
    PreToolUse: [
      { command: 'echo "error info" >&2' },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  assert('stderr-捕获', results[0].stderr?.trim() === 'error info');
}

// ============================================================
// Test 13: 第一个 hook 阻止时，后续 hooks 不执行
// ============================================================
{
  const marker = join(tmpDir, 'skip_after_block.txt');
  if (existsSync(marker)) rmSync(marker);

  const config: HooksConfig = {
    PreToolUse: [
      { command: 'exit 2' },
      { command: `echo "should-not-run" > "${marker}"` },
    ],
  };
  const engine = new HooksEngine(config);
  const results = await engine.run('PreToolUse', { tool: 'Bash', input: {} });
  assert('阻止后跳过-只有1个结果', results.length === 1);
  assert('阻止后跳过-后续未执行', !existsSync(marker));
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nhooks tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
})();
