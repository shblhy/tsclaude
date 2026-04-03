/**
 * TDD: AgentDefinitionLoader
 *
 * 对应 Claude Code 的 .claude/agents/ 目录加载 Agent 定义
 * 从 Markdown frontmatter 中解析 Agent 配置
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AgentDefinitionLoader,
  AgentDefinition,
} from './agent_definition_loader.js';

describe('AgentDefinitionLoader', () => {
  const loader = new AgentDefinitionLoader();

  it('parses simple frontmatter with name and description', () => {
    const md = `---
name: my-agent
description: A helpful agent
---
# Agent Instructions
Do something useful.`;
    const def = loader.parse(md);
    assert.equal(def.name, 'my-agent');
    assert.equal(def.description, 'A helpful agent');
  });

  it('extracts body content after frontmatter', () => {
    const md = `---
name: test-agent
description: test
---
Body content here.`;
    const def = loader.parse(md);
    assert.ok(def.body.includes('Body content here.'));
    assert.ok(!def.body.includes('---'));
  });

  it('returns null name if frontmatter missing name', () => {
    const md = `---
description: no name here
---
content`;
    const def = loader.parse(md);
    assert.equal(def.name, undefined);
  });

  it('parses model field from frontmatter', () => {
    const md = `---
name: smart-agent
description: uses opus
model: claude-opus-4-5
---
instructions`;
    const def = loader.parse(md);
    assert.equal(def.model, 'claude-opus-4-5');
  });

  it('parses mode field from frontmatter', () => {
    const md = `---
name: plan-agent
description: planning only
mode: plan
---
instructions`;
    const def = loader.parse(md);
    assert.equal(def.mode, 'plan');
  });

  it('parses isolation field from frontmatter', () => {
    const md = `---
name: isolated-agent
description: runs in worktree
isolation: worktree
---
instructions`;
    const def = loader.parse(md);
    assert.equal(def.isolation, 'worktree');
  });

  it('handles content without frontmatter', () => {
    const md = `# No frontmatter
Just regular content.`;
    const def = loader.parse(md);
    assert.equal(def.name, undefined);
    assert.ok(def.body.includes('No frontmatter'));
  });

  it('isValid returns true when name and description present', () => {
    const def: AgentDefinition = {
      name: 'valid',
      description: 'desc',
      body: 'content',
    };
    assert.equal(loader.isValid(def), true);
  });

  it('isValid returns false when name missing', () => {
    const def: AgentDefinition = {
      name: undefined,
      description: 'desc',
      body: 'content',
    };
    assert.equal(loader.isValid(def), false);
  });

  it('isValid returns false when description missing', () => {
    const def: AgentDefinition = {
      name: 'name',
      description: undefined,
      body: 'content',
    };
    assert.equal(loader.isValid(def), false);
  });

  it('parses multiple frontmatter fields', () => {
    const md = `---
name: full-agent
description: full featured
model: claude-sonnet-4-5
mode: acceptEdits
isolation: worktree
---
Full content here`;
    const def = loader.parse(md);
    assert.equal(def.name, 'full-agent');
    assert.equal(def.model, 'claude-sonnet-4-5');
    assert.equal(def.mode, 'acceptEdits');
    assert.equal(def.isolation, 'worktree');
  });

  it('getAgentNames returns names from list of definitions', () => {
    const defs: AgentDefinition[] = [
      { name: 'a', description: 'd1', body: '' },
      { name: 'b', description: 'd2', body: '' },
      { name: undefined, description: 'd3', body: '' },
    ];
    const names = loader.getAgentNames(defs);
    assert.deepEqual(names, ['a', 'b']);
  });

  it('findByName returns matching definition', () => {
    const defs: AgentDefinition[] = [
      { name: 'alpha', description: 'desc', body: 'content' },
      { name: 'beta', description: 'desc2', body: 'content2' },
    ];
    const found = loader.findByName(defs, 'alpha');
    assert.ok(found);
    assert.equal(found?.name, 'alpha');
  });

  it('findByName returns null when not found', () => {
    const defs: AgentDefinition[] = [
      { name: 'alpha', description: 'desc', body: 'content' },
    ];
    const found = loader.findByName(defs, 'gamma');
    assert.equal(found, null);
  });
});
