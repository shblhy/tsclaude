/**
 * TDD: AgentProgressTracker - Agent 任务进度追踪器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentProgressTracker, AgentPhase } from './agent_progress_tracker.js';

describe('AgentProgressTracker', () => {
  it('starts in idle phase', () => {
    const t = new AgentProgressTracker();
    assert.equal(t.phase, AgentPhase.Idle);
  });

  it('transitions to thinking when thinking() called', () => {
    const t = new AgentProgressTracker();
    t.thinking();
    assert.equal(t.phase, AgentPhase.Thinking);
  });

  it('transitions to tool_executing when toolStart() called', () => {
    const t = new AgentProgressTracker();
    t.toolStart('Bash', 'tu_1');
    assert.equal(t.phase, AgentPhase.ToolExecuting);
    assert.equal(t.activeToolName, 'Bash');
  });

  it('returns to responding after toolEnd()', () => {
    const t = new AgentProgressTracker();
    t.toolStart('Read', 'tu_2');
    t.toolEnd('tu_2');
    assert.equal(t.phase, AgentPhase.Responding);
    assert.equal(t.activeToolName, null);
  });

  it('tracks completed tool count', () => {
    const t = new AgentProgressTracker();
    t.toolStart('Bash', 'tu_1');
    t.toolEnd('tu_1');
    t.toolStart('Read', 'tu_2');
    t.toolEnd('tu_2');
    assert.equal(t.completedToolCount, 2);
  });

  it('resets to idle on reset()', () => {
    const t = new AgentProgressTracker();
    t.thinking();
    t.toolStart('Write', 'tu_1');
    t.reset();
    assert.equal(t.phase, AgentPhase.Idle);
    assert.equal(t.completedToolCount, 0);
  });

  it('finish() transitions to done', () => {
    const t = new AgentProgressTracker();
    t.thinking();
    t.finish();
    assert.equal(t.phase, AgentPhase.Done);
  });

  it('elapsedMs increases after start', async () => {
    const t = new AgentProgressTracker();
    t.thinking();
    await new Promise(r => setTimeout(r, 10));
    assert.ok(t.elapsedMs >= 5);
  });

  it('toolHistory records tool executions in order', () => {
    const t = new AgentProgressTracker();
    t.toolStart('Bash', 'tu_1');
    t.toolEnd('tu_1');
    t.toolStart('Read', 'tu_2');
    t.toolEnd('tu_2');
    const history = t.toolHistory;
    assert.equal(history.length, 2);
    assert.equal(history[0].name, 'Bash');
    assert.equal(history[1].name, 'Read');
  });

  it('phase listener called on transition', () => {
    const t = new AgentProgressTracker();
    const phases: AgentPhase[] = [];
    t.onPhaseChange(p => phases.push(p));
    t.thinking();
    t.toolStart('Bash', 'tu_1');
    assert.deepEqual(phases, [AgentPhase.Thinking, AgentPhase.ToolExecuting]);
  });
});
