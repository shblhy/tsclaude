/**
 * TeamCreateTool 测试
 */
import { TeamCreateTool } from '../src/tools/team_create_tool.js';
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
    const tool = new TeamCreateTool(testDir);

    await test('应该创建新团队', async () => {
      const toolResult = await tool.execute({
        team_name: 'test-team',
        description: 'Test team',
      });

      if (toolResult.isError) throw new Error('创建失败');
      const result = JSON.parse(toolResult.content);
      if (!result.success) throw new Error('创建失败');
      if (result.team_name !== 'test-team') throw new Error('团队名称不匹配');
      if (result.lead_agent_id !== 'team-lead@test-team') throw new Error('lead agent ID 不正确');
    });

    await test('应该创建团队配置文件', async () => {
      await tool.execute({
        team_name: 'config-test',
        description: 'Config test',
      });

      const configPath = join(testDir, 'config-test', 'config.json');
      const content = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(content);

      if (config.name !== 'config-test') throw new Error('配置名称不匹配');
      if (config.members.length !== 1) throw new Error('成员数量不正确');
    });

    await test('应该清理团队名称', async () => {
      const toolResult = await tool.execute({
        team_name: 'Test Team #1',
        description: 'Test',
      });

      const result = JSON.parse(toolResult.content);
      if (result.team_name !== 'test-team--1') throw new Error('名称清理失败');
    });

    await test('应该拒绝空团队名称', async () => {
      const toolResult = await tool.execute({
        team_name: '',
        description: 'Test',
      });

      if (!toolResult.isError) throw new Error('应该返回错误');
    });

    console.log('✅ All TeamCreateTool tests passed');
  } finally {
    await fs.rm(testDir, { recursive: true, force: true });
  }
}

main();
