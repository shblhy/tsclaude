/**
 * EnterWorktreeTool 测试
 */
import { EnterWorktreeTool } from '../src/tools/enter_worktree_tool.js';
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

    const tool = new EnterWorktreeTool(testDir);

    await test('应该创建 worktree', async () => {
      const toolResult = await tool.execute({
        name: 'test-worktree',
      });

      if (toolResult.isError) throw new Error('创建失败');
      const result = JSON.parse(toolResult.content);
      if (!result.worktreePath) throw new Error('缺少 worktreePath');
      if (!result.worktreePath.includes('test-worktree')) throw new Error('路径不正确');
    });

    await test('应该验证 worktree 名称', async () => {
      const toolResult = await tool.execute({
        name: '../../../etc',
      });

      if (!toolResult.isError) throw new Error('应该返回错误');
    });

    await test('应该有正确的工具名称', () => {
      if (tool.name !== 'EnterWorktree') throw new Error('工具名称不正确');
    });

    console.log('✅ All EnterWorktreeTool tests passed');
  } finally {
    await fs.rm(testDir, { recursive: true, force: true });
  }
}

main();
