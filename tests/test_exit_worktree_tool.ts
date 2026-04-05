/**
 * ExitWorktreeTool 测试
 */
import { EnterWorktreeTool } from '../src/tools/enter_worktree_tool.js';
import { ExitWorktreeTool } from '../src/tools/exit_worktree_tool.js';
import { promises as fs } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { execSync } from 'child_process';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    throw e;
  }
}

async function main() {
  const testDir = join(tmpdir(), `tsclaude-test-${Date.now()}`);
  await fs.mkdir(testDir, { recursive: true });

  try {
    // 初始化 git 仓库
    execSync('git init', { cwd: testDir, stdio: 'ignore' });
    execSync('git config user.email "test@test.com"', { cwd: testDir, stdio: 'ignore' });
    execSync('git config user.name "Test"', { cwd: testDir, stdio: 'ignore' });
    await fs.writeFile(join(testDir, 'README.md'), '# Test');
    execSync('git add .', { cwd: testDir, stdio: 'ignore' });
    execSync('git commit -m "Initial commit"', { cwd: testDir, stdio: 'ignore' });

    const enterTool = new EnterWorktreeTool(testDir);
    const exitTool = new ExitWorktreeTool(testDir, enterTool);

    await test('应该退出 worktree 并保留', async () => {
      // 先创建 worktree
      await enterTool.execute({ name: 'exit-test' });

      // 退出并保留
      const toolResult = await exitTool.execute({ action: 'keep' });

      if (toolResult.isError) {
        const result = JSON.parse(toolResult.content);
        throw new Error(`退出失败: ${result.error}`);
      }
      const result = JSON.parse(toolResult.content);
      if (!result.success) throw new Error('退出失败');
    });

    await test('应该退出 worktree 并删除', async () => {
      // 创建 worktree
      const enterResult = await enterTool.execute({ name: 'remove-test' });
      const enterData = JSON.parse(enterResult.content);

      // 退出并删除
      const toolResult = await exitTool.execute({ action: 'remove', discard_changes: true });

      if (toolResult.isError) throw new Error('退出失败');
      const result = JSON.parse(toolResult.content);
      if (!result.success) throw new Error('退出失败');

      // 验证 worktree 已删除
      const exists = await fs.access(enterData.worktreePath).then(() => true).catch(() => false);
      if (exists) throw new Error('worktree 应该被删除');
    });

    await test('应该有正确的工具名称', () => {
      if (exitTool.name !== 'ExitWorktree') throw new Error('工具名称不正确');
    });

    console.log('✅ All ExitWorktreeTool tests passed');
  } finally {
    await fs.rm(testDir, { recursive: true, force: true });
  }
}

main();
