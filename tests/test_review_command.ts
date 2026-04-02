/**
 * 测试 /review 命令 - AI 代码审查
 *
 * 对应 Claude Code 的 src/commands/review/
 * 获取 git diff 发送给 AI 进行代码审查
 *
 * 运行方式：npx tsx tests/test_review_command.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { ReviewDiffCollector, parseReviewTarget } =
    await import('../src/services/review_diff.js');

  // === Test 1: 解析 review target - 空参数 ===
  console.log('Test 1: 解析 review target - 空参数（默认 unstaged）');
  const t1 = parseReviewTarget('');
  assert(t1.type === 'unstaged', '空参数应为 unstaged');

  // === Test 2: 解析 review target - staged ===
  console.log('Test 2: 解析 review target - staged');
  const t2 = parseReviewTarget('staged');
  assert(t2.type === 'staged', '应为 staged');

  // === Test 3: 解析 review target - --staged ===
  console.log('Test 3: 解析 review target - --staged');
  const t3 = parseReviewTarget('--staged');
  assert(t3.type === 'staged', '--staged 应为 staged');

  // === Test 4: 解析 review target - HEAD~3 ===
  console.log('Test 4: 解析 review target - HEAD~3');
  const t4 = parseReviewTarget('HEAD~3');
  assert(t4.type === 'commit_range', 'HEAD~3 应为 commit_range');
  assert(t4.range === 'HEAD~3', 'range 应为 HEAD~3');

  // === Test 5: 解析 review target - commit hash ===
  console.log('Test 5: 解析 review target - commit hash');
  const t5 = parseReviewTarget('abc1234');
  assert(t5.type === 'commit_range', 'commit hash 应为 commit_range');
  assert(t5.range === 'abc1234', 'range 应为 abc1234');

  // === Test 6: 解析 review target - all ===
  console.log('Test 6: 解析 review target - all');
  const t6 = parseReviewTarget('all');
  assert(t6.type === 'all', '应为 all');

  // === Test 7: 解析 review target - branch diff ===
  console.log('Test 7: 解析 review target - branch diff');
  const t7 = parseReviewTarget('main..HEAD');
  assert(t7.type === 'commit_range', '应为 commit_range');
  assert(t7.range === 'main..HEAD', 'range 应为 main..HEAD');

  // === Test 8: ReviewDiffCollector - 在 git 仓库中 ===
  console.log('Test 8: ReviewDiffCollector - 在 git 仓库中');
  // 使用当前项目目录（tsclaude 就是 git 仓库）
  const cwd = path.resolve(__dirname, '..');
  const collector = new ReviewDiffCollector(cwd);
  assert(collector.isGitRepo(), '当前目录应是 git 仓库');

  // === Test 9: ReviewDiffCollector - 在非 git 目录中 ===
  console.log('Test 9: ReviewDiffCollector - 在非 git 目录中');
  const tmpDir = path.join(os.tmpdir(), `tsclaude-review-test-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const nonGit = new ReviewDiffCollector(tmpDir);
  assert(!nonGit.isGitRepo(), '临时目录不应是 git 仓库');
  fs.rmSync(tmpDir, { recursive: true, force: true });

  // === Test 10: ReviewDiffCollector - 获取 diff ===
  console.log('Test 10: ReviewDiffCollector - 获取 diff');
  const result = collector.collectDiff({ type: 'commit_range', range: 'HEAD~1' });
  assert(result !== null, 'HEAD~1 的 diff 应非 null');
  if (result) {
    assert(typeof result.diff === 'string', 'diff 应是 string');
    assert(typeof result.summary === 'string', 'summary 应是 string');
    assert(typeof result.filesChanged === 'number', 'filesChanged 应是 number');
  }

  // === Test 11: ReviewDiffCollector - 格式化 review prompt ===
  console.log('Test 11: 格式化 review prompt');
  const prompt = collector.formatReviewPrompt({
    diff: '+hello\n-world',
    summary: '1 file changed, 1 insertion(+), 1 deletion(-)',
    filesChanged: 1,
    target: 'unstaged changes',
  });
  assert(prompt.includes('+hello'), 'prompt 应包含 diff 内容');
  assert(prompt.includes('代码审查'), 'prompt 应包含审查指示');
  assert(prompt.includes('unstaged'), 'prompt 应包含目标描述');

  // === Test 12: ReviewDiffCollector - 空 diff 处理 ===
  console.log('Test 12: 空 diff 处理');
  // staged diff 可能为空
  const emptyResult = collector.collectDiff({ type: 'staged' });
  // 如果 staged 为空，应返回 filesChanged: 0
  if (emptyResult && emptyResult.filesChanged === 0) {
    assert(emptyResult.diff === '', '空 diff 应为空字符串');
  } else {
    // staged 有内容也合理
    passed++;
  }

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
