/**
 * TeamDeleteTool 测试
 */
import { TeamCreateTool } from '../src/tools/team_create_tool.js';
import { TeamDeleteTool } from '../src/tools/team_delete_tool.js';
import { promises as fs } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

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
    const createTool = new TeamCreateTool(testDir);
    const deleteTool = new TeamDeleteTool(testDir);

    await test('应该删除已存在的团队', async () => {
      await createTool.execute({
        team_name: 'delete-test',
        description: 'Test',
      });

      const deleteResult = await deleteTool.execute({
        team_name: 'delete-test',
      });

      if (deleteResult.isError) throw new Error('删除失败');
      const result = JSON.parse(deleteResult.content);
      if (!result.success) throw new Error('删除失败');

      const configPath = join(testDir, 'delete-test', 'config.json');
      const exists = await fs.access(configPath).then(() => true).catch(() => false);
      if (exists) throw new Error('配置文件应该被删除');
    });

    await test('应该处理不存在的团队', async () => {
      const deleteResult = await deleteTool.execute({
        team_name: 'non-existent',
      });

      if (deleteResult.isError) throw new Error('不应该返回错误');
      const result = JSON.parse(deleteResult.content);
      if (!result.success) throw new Error('应该返回成功');
    });

    await test('应该拒绝删除有活跃成员的团队', async () => {
      await createTool.execute({
        team_name: 'active-team',
        description: 'Test',
      });

      const configPath = join(testDir, 'active-team', 'config.json');
      const content = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(content);
      config.members.push({
        agentId: 'agent1@active-team',
        name: 'agent1',
        joinedAt: Date.now(),
        tmuxPaneId: 'pane1',
        cwd: '/test',
        subscriptions: [],
        isActive: true,
      });
      await fs.writeFile(configPath, JSON.stringify(config, null, 2));

      const deleteResult = await deleteTool.execute({
        team_name: 'active-team',
      });

      if (!deleteResult.isError) throw new Error('应该返回错误');
    });

    console.log('✅ All TeamDeleteTool tests passed');
  } finally {
    await fs.rm(testDir, { recursive: true, force: true });
  }
}

main();
