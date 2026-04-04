import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PipelineStageRunner } from './pipeline_stage_runner.ts';

describe('PipelineStageRunner', () => {
  it('runs single stage and returns result', async () => {
    const runner = new PipelineStageRunner<number>();
    runner.addStage('double', async (n) => n * 2);
    const result = await runner.run(5);
    assert.equal(result, 10);
  });

  it('chains multiple stages in order', async () => {
    const runner = new PipelineStageRunner<number>();
    runner.addStage('add1', async (n) => n + 1);
    runner.addStage('mul3', async (n) => n * 3);
    runner.addStage('sub2', async (n) => n - 2);
    const result = await runner.run(4);
    // (4+1)*3-2 = 13
    assert.equal(result, 13);
  });

  it('returns original value with no stages', async () => {
    const runner = new PipelineStageRunner<string>();
    const result = await runner.run('hello');
    assert.equal(result, 'hello');
  });

  it('stage order respects insertion order', async () => {
    const runner = new PipelineStageRunner<string>();
    const log: string[] = [];
    runner.addStage('a', async (v) => { log.push('a'); return v; });
    runner.addStage('b', async (v) => { log.push('b'); return v; });
    await runner.run('x');
    assert.deepEqual(log, ['a', 'b']);
  });

  it('getStageNames returns names in order', () => {
    const runner = new PipelineStageRunner<number>();
    runner.addStage('s1', async (v) => v);
    runner.addStage('s2', async (v) => v);
    assert.deepEqual(runner.getStageNames(), ['s1', 's2']);
  });

  it('removeStage skips that stage', async () => {
    const runner = new PipelineStageRunner<number>();
    runner.addStage('add10', async (n) => n + 10);
    runner.addStage('mul2', async (n) => n * 2);
    runner.removeStage('add10');
    const result = await runner.run(5);
    assert.equal(result, 10);
  });

  it('propagates errors from stages', async () => {
    const runner = new PipelineStageRunner<number>();
    runner.addStage('boom', async () => { throw new Error('stage error'); });
    await assert.rejects(() => runner.run(1), /stage error/);
  });
});
