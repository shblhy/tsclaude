/**
 * Plan Mode 工具测试
 *
 * 测试 PlanModeManager + EnterPlanMode/ExitPlanMode 工具
 * TDD：先测试，再实现
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { PlanModeManager } from '../src/services/plan_mode_manager.js';
import { EnterPlanModeTool } from '../src/tools/enter_plan_mode_tool.js';
import { ExitPlanModeTool } from '../src/tools/exit_plan_mode_tool.js';

// ────────────────────────────────────────────
// PlanModeManager 状态机测试
// ────────────────────────────────────────────

describe('PlanModeManager', () => {
  test('初始状态不在 plan mode', () => {
    const mgr = new PlanModeManager();
    assert.equal(mgr.isActive(), false);
  });

  test('enter() 后进入 plan mode', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    assert.equal(mgr.isActive(), true);
  });

  test('exit() 后退出 plan mode', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    mgr.exit();
    assert.equal(mgr.isActive(), false);
  });

  test('enter() 保存 prePlanMode', () => {
    const mgr = new PlanModeManager('default');
    mgr.enter();
    assert.equal(mgr.getPrePlanMode(), 'default');
  });

  test('exit() 恢复 prePlanMode', () => {
    const mgr = new PlanModeManager('acceptEdits');
    mgr.enter();
    const restored = mgr.exit();
    assert.equal(restored, 'acceptEdits');
    assert.equal(mgr.getPrePlanMode(), undefined);
  });

  test('重复 enter() 不改变 prePlanMode', () => {
    const mgr = new PlanModeManager('default');
    mgr.enter();
    mgr.enter(); // 已经在 plan mode 中
    assert.equal(mgr.getPrePlanMode(), 'default');
  });

  test('未进入 plan mode 时 exit() 是幂等的', () => {
    const mgr = new PlanModeManager('default');
    const result = mgr.exit();
    assert.equal(result, 'default');
    assert.equal(mgr.isActive(), false);
  });

  test('保存和读取计划内容', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    mgr.setPlan('## 计划\n1. 实现登录\n2. 实现注册');
    assert.ok(mgr.getPlan()!.includes('实现登录'));
  });

  test('exit() 后清除计划内容', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    mgr.setPlan('some plan');
    mgr.exit();
    assert.equal(mgr.getPlan(), undefined);
  });

  test('支持 allowedPrompts', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    mgr.setAllowedPrompts([{ tool: 'Bash', prompt: 'run tests' }]);
    const prompts = mgr.getAllowedPrompts();
    assert.equal(prompts.length, 1);
    assert.equal(prompts[0].prompt, 'run tests');
  });

  test('exit() 后 allowedPrompts 持续保留（供实现阶段使用）', () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    mgr.setAllowedPrompts([{ tool: 'Bash', prompt: 'run tests' }]);
    mgr.exit();
    // allowedPrompts 应在退出后继续保留，供实现阶段权限检查使用
    assert.equal(mgr.getAllowedPrompts().length, 1, 'allowedPrompts 应在退出后继续保留');
  });
});

// ────────────────────────────────────────────
// EnterPlanModeTool 工具测试
// ────────────────────────────────────────────

describe('EnterPlanModeTool', () => {
  test('工具名称为 EnterPlanMode', () => {
    const mgr = new PlanModeManager();
    const tool = new EnterPlanModeTool(mgr);
    assert.equal(tool.name, 'EnterPlanMode');
  });

  test('isReadOnly 为 true', () => {
    const mgr = new PlanModeManager();
    const tool = new EnterPlanModeTool(mgr);
    assert.equal(tool.isReadOnly(), true);
  });

  test('execute() 进入 plan mode', async () => {
    const mgr = new PlanModeManager();
    const tool = new EnterPlanModeTool(mgr);
    await tool.execute({});
    assert.equal(mgr.isActive(), true);
  });

  test('execute() 返回指引信息', async () => {
    const mgr = new PlanModeManager();
    const tool = new EnterPlanModeTool(mgr);
    const result = await tool.execute({});
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 10, '应返回指引文本');
    // 应包含"plan"或"只读"相关提示
    assert.ok(
      text.toLowerCase().includes('plan') || text.includes('只读') || text.includes('read-only'),
      '应包含 plan/只读 相关提示'
    );
  });
});

// ────────────────────────────────────────────
// ExitPlanModeTool 工具测试
// ────────────────────────────────────────────

describe('ExitPlanModeTool', () => {
  test('工具名称为 ExitPlanMode', () => {
    const mgr = new PlanModeManager();
    const tool = new ExitPlanModeTool(mgr);
    assert.equal(tool.name, 'ExitPlanMode');
  });

  test('execute() 退出 plan mode', async () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    const tool = new ExitPlanModeTool(mgr);
    await tool.execute({});
    assert.equal(mgr.isActive(), false);
  });

  test('execute() 支持 allowedPrompts 参数', async () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    const tool = new ExitPlanModeTool(mgr);
    await tool.execute({
      allowedPrompts: [
        { tool: 'Bash', prompt: 'run tests' },
        { tool: 'Bash', prompt: 'install dependencies' },
      ],
    });
    assert.equal(mgr.getAllowedPrompts().length, 2);
  });

  test('execute() 返回确认信息', async () => {
    const mgr = new PlanModeManager();
    mgr.enter();
    const tool = new ExitPlanModeTool(mgr);
    const result = await tool.execute({});
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0, '应有返回内容');
  });

  test('未在 plan mode 时 execute() 不报错', async () => {
    const mgr = new PlanModeManager();
    const tool = new ExitPlanModeTool(mgr);
    // 不应抛出异常
    const result = await tool.execute({});
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0);
  });

  test('输入 schema 包含 allowedPrompts 字段', () => {
    const mgr = new PlanModeManager();
    const tool = new ExitPlanModeTool(mgr);
    const schema = tool.inputSchema as { properties: Record<string, unknown> };
    assert.ok('allowedPrompts' in schema.properties, 'inputSchema 应有 allowedPrompts 字段');
  });
});

// ────────────────────────────────────────────
// Plan Mode 工作流集成测试
// ────────────────────────────────────────────

describe('Plan Mode 工作流', () => {
  test('完整工作流：enter → plan → exit', async () => {
    const mgr = new PlanModeManager('default');
    const enterTool = new EnterPlanModeTool(mgr);
    const exitTool = new ExitPlanModeTool(mgr);

    // 1. 进入 plan mode
    await enterTool.execute({});
    assert.equal(mgr.isActive(), true);
    assert.equal(mgr.getPrePlanMode(), 'default');

    // 2. 设置计划内容
    mgr.setPlan('## Implementation Plan\n1. Add tests\n2. Implement feature');

    // 3. 退出 plan mode，带 allowedPrompts
    await exitTool.execute({
      allowedPrompts: [{ tool: 'Bash', prompt: 'run tests' }],
    });

    assert.equal(mgr.isActive(), false);
    assert.equal(mgr.getPrePlanMode(), undefined);
    // allowedPrompts 在 exit 时应已保存
    assert.equal(mgr.getAllowedPrompts().length, 1);
  });
});
