/**
 * SkillTool 测试
 */
import { SkillTool } from '../src/tools/skill_tool.js';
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
  const skillsDir = join(testDir, 'skills');
  await fs.mkdir(skillsDir, { recursive: true });

  try {
    // 创建测试技能
    const testSkillDir = join(skillsDir, 'test-skill');
    await fs.mkdir(testSkillDir, { recursive: true });
    await fs.writeFile(
      join(testSkillDir, 'skill.md'),
      `---
name: test-skill
description: A test skill
---

# Test Skill

This is a test skill for unit testing.

When invoked, respond with "Test skill executed successfully".
`
    );

    const tool = new SkillTool(skillsDir);

    await test('应该加载技能', async () => {
      const skills = await tool.loadSkills();
      if (skills.length === 0) throw new Error('未加载到技能');
      if (!skills.some(s => s.name === 'test-skill')) throw new Error('未找到 test-skill');
    });

    await test('应该执行技能', async () => {
      const toolResult = await tool.execute({
        skill: 'test-skill',
        args: '',
      });

      if (toolResult.isError) throw new Error('执行失败');
      const result = JSON.parse(toolResult.content);
      if (!result.success) throw new Error('执行失败');
      if (result.skillName !== 'test-skill') throw new Error('技能名称不匹配');
    });

    await test('应该处理不存在的技能', async () => {
      const toolResult = await tool.execute({
        skill: 'non-existent',
        args: '',
      });

      if (!toolResult.isError) throw new Error('应该返回错误');
    });

    await test('应该有正确的工具名称', () => {
      if (tool.name !== 'Skill') throw new Error('工具名称不正确');
    });

    console.log('✅ All SkillTool tests passed');
  } finally {
    await fs.rm(testDir, { recursive: true, force: true });
  }
}

main();
