/**
 * TDD: AgentStatusReporter - Agent 状态报告聚合器测试
 *
 * 对应 Claude Code 中 Agent Swarm 的状态汇总逻辑：
 * - 注册/更新 Agent 状态
 * - 聚合多 Agent 进度
 * - 生成文本状态报告
 * - 检测卡住的 Agent
 *
 * 运行: npx tsx --test src/services/agent_status_reporter.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { AgentStatusReporter } from './agent_status_reporter.js';

describe('AgentStatusReporter', () => {
  let reporter: AgentStatusReporter;

  beforeEach(() => {
    reporter = new AgentStatusReporter({ stuckThresholdMs: 5000 });
  });

  describe('registerAgent', () => {
    it('should register an agent', () => {
      reporter.registerAgent('agent-1', 'Fix bug in auth module');
      assert.equal(reporter.getAgentCount(), 1);
    });

    it('should set initial status as pending', () => {
      reporter.registerAgent('a1', 'task');
      const status = reporter.getAgentStatus('a1');
      assert.equal(status?.state, 'pending');
    });
  });

  describe('updateAgent', () => {
    it('should update agent state to running', () => {
      reporter.registerAgent('a1', 'task');
      reporter.updateAgent('a1', 'running', 'Analyzing code...');
      assert.equal(reporter.getAgentStatus('a1')?.state, 'running');
    });

    it('should update status message', () => {
      reporter.registerAgent('a1', 'task');
      reporter.updateAgent('a1', 'running', 'Working on step 2');
      assert.equal(reporter.getAgentStatus('a1')?.message, 'Working on step 2');
    });

    it('should update timestamp on status change', () => {
      reporter.registerAgent('a1', 'task');
      const before = Date.now();
      reporter.updateAgent('a1', 'running', 'started');
      const status = reporter.getAgentStatus('a1');
      assert.ok(status!.updatedAt.getTime() >= before);
    });

    it('should ignore updates for unknown agent', () => {
      // Should not throw
      reporter.updateAgent('nonexistent', 'running', 'msg');
      assert.equal(reporter.getAgentCount(), 0);
    });
  });

  describe('completeAgent', () => {
    it('should mark agent as completed', () => {
      reporter.registerAgent('a1', 'task');
      reporter.completeAgent('a1', true, 'Done!');
      assert.equal(reporter.getAgentStatus('a1')?.state, 'completed');
    });

    it('should mark agent as failed', () => {
      reporter.registerAgent('a1', 'task');
      reporter.completeAgent('a1', false, 'Error occurred');
      assert.equal(reporter.getAgentStatus('a1')?.state, 'failed');
    });
  });

  describe('getAgentStatus', () => {
    it('should return null for unknown agent', () => {
      assert.equal(reporter.getAgentStatus('unknown'), null);
    });
  });

  describe('getAgentCount', () => {
    it('should start at 0', () => {
      assert.equal(reporter.getAgentCount(), 0);
    });

    it('should count all registered agents', () => {
      reporter.registerAgent('a1', 't1');
      reporter.registerAgent('a2', 't2');
      assert.equal(reporter.getAgentCount(), 2);
    });
  });

  describe('getRunningAgents', () => {
    it('should return empty if none running', () => {
      reporter.registerAgent('a1', 'task');
      assert.equal(reporter.getRunningAgents().length, 0);
    });

    it('should return only running agents', () => {
      reporter.registerAgent('a1', 't1');
      reporter.registerAgent('a2', 't2');
      reporter.updateAgent('a1', 'running', 'working');
      assert.equal(reporter.getRunningAgents().length, 1);
    });
  });

  describe('generateReport', () => {
    it('should return a string report', () => {
      reporter.registerAgent('a1', 'Fix auth bug');
      reporter.updateAgent('a1', 'running', 'Analyzing...');
      const report = reporter.generateReport();
      assert.ok(typeof report === 'string');
      assert.ok(report.length > 0);
    });

    it('should include agent task in report', () => {
      reporter.registerAgent('a1', 'Fix auth bug');
      const report = reporter.generateReport();
      assert.ok(report.includes('Fix auth bug'));
    });

    it('should return "No agents" for empty reporter', () => {
      const report = reporter.generateReport();
      assert.ok(report.toLowerCase().includes('no agent') || report.length === 0 || report.includes('0'));
    });
  });

  describe('getAggregateStats', () => {
    it('should count by state', () => {
      reporter.registerAgent('a1', 't1');
      reporter.registerAgent('a2', 't2');
      reporter.registerAgent('a3', 't3');
      reporter.updateAgent('a1', 'running', 'w');
      reporter.completeAgent('a2', true, 'done');
      const stats = reporter.getAggregateStats();
      assert.equal(stats.pending, 1);
      assert.equal(stats.running, 1);
      assert.equal(stats.completed, 1);
    });
  });

  describe('reset', () => {
    it('should clear all agents', () => {
      reporter.registerAgent('a1', 't1');
      reporter.reset();
      assert.equal(reporter.getAgentCount(), 0);
    });
  });
});
