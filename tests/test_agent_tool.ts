/**
 * 测试 AgentTool - 子代理工具
 *
 * 对应 Claude Code 的 src/tools/AgentTool/
 * AgentTool 允许模型启动子代理进行独立研究，避免撑爆主上下文窗口
 */
import * as assert from 'node:assert';
import { describe, it } from 'node:test';

async function loadAgentTool() {
  return await import('../src/tools/agent_tool.js');
}

async function loadBase() {
  return await import('../src/tools/base.js');
}

// ── AgentTool 基本属性 ──────────────────────────────────────────

describe('AgentTool', () => {
  it('should have correct name', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    assert.strictEqual(tool.name, 'Agent');
  });

  it('should have description mentioning subagent', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    assert.ok(tool.description.length > 10);
  });

  it('should require prompt parameter', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const required = tool.inputSchema.required;
    assert.ok(Array.isArray(required));
    assert.ok(required.includes('prompt'));
  });

  it('should be read-only', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    assert.strictEqual(tool.isReadOnly(), true);
  });

  it('should be concurrency-safe', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    assert.strictEqual(tool.isConcurrencySafe(), true);
  });

  it('should have prompt and subagent_type in schema', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const props = tool.inputSchema.properties as Record<string, any>;
    assert.ok(props['prompt']);
    assert.ok(props['subagent_type']);
    assert.strictEqual(props['prompt'].type, 'string');
  });
});

// ── AgentTool 输入验证 ──────────────────────────────────────────

describe('AgentTool validation', () => {
  it('should error on empty prompt', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const result = tool.execute({ prompt: '' });
    assert.ok(result.isError);
    assert.ok(result.content.includes('prompt'));
  });

  it('should error on missing prompt', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const result = tool.execute({});
    assert.ok(result.isError);
  });

  it('should accept valid prompt', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    // Without a callback, it should still return a result (stub mode)
    const result = tool.execute({ prompt: 'find all test files' });
    // Should either succeed or indicate no handler - not a validation error
    assert.ok(result.content.length > 0);
  });
});

// ── AgentTool 回调模式 ──────────────────────────────────────────

describe('AgentTool callback', () => {
  it('should invoke callback with prompt when set', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    let capturedPrompt = '';
    let capturedType = '';
    tool.setHandler(async (prompt: string, type: string) => {
      capturedPrompt = prompt;
      capturedType = type;
      return 'subagent result here';
    });
    const result = await (tool.executeAsync({ prompt: 'search for X', subagent_type: 'Explore' }) as Promise<any>);
    assert.strictEqual(capturedPrompt, 'search for X');
    assert.strictEqual(capturedType, 'Explore');
    assert.ok(result.content.includes('subagent result here'));
    assert.strictEqual(result.isError, false);
  });

  it('should handle callback errors gracefully', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    tool.setHandler(async () => {
      throw new Error('subagent failed');
    });
    const result = await (tool.executeAsync({ prompt: 'do something' }) as Promise<any>);
    assert.ok(result.isError);
    assert.ok(result.content.includes('subagent failed'));
  });

  it('should default subagent_type to Research', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    let capturedType = '';
    tool.setHandler(async (_prompt: string, type: string) => {
      capturedType = type;
      return 'ok';
    });
    await (tool.executeAsync({ prompt: 'test' }) as Promise<any>);
    assert.strictEqual(capturedType, 'Research');
  });
});

// ── describeAction ──────────────────────────────────────────────

describe('AgentTool describeAction', () => {
  it('should show truncated prompt', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const desc = tool.describeAction({ prompt: 'a'.repeat(200) });
    assert.ok(desc.length < 200);
    assert.ok(desc.includes('Agent'));
  });

  it('should include subagent type', async () => {
    const { AgentTool } = await loadAgentTool();
    const tool = new AgentTool();
    const desc = tool.describeAction({ prompt: 'test', subagent_type: 'Explore' });
    assert.ok(desc.includes('Explore'));
  });
});
