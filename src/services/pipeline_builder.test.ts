/**
 * PipelineBuilder 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PipelineBuilder } from './pipeline_builder.js';

describe('PipelineBuilder', () => {
  it('单个步骤的管道', async () => {
    const pipeline = new PipelineBuilder<number>()
      .pipe(x => x * 2)
      .build();
    assert.equal(await pipeline(5), 10);
  });

  it('多个步骤按顺序执行', async () => {
    const pipeline = new PipelineBuilder<number>()
      .pipe(x => x + 1)
      .pipe(x => x * 3)
      .pipe(x => x - 2)
      .build();
    assert.equal(await pipeline(4), 13); // (4+1)*3-2=13
  });

  it('支持异步步骤', async () => {
    const pipeline = new PipelineBuilder<string>()
      .pipe(async s => s.toUpperCase())
      .pipe(async s => `[${s}]`)
      .build();
    assert.equal(await pipeline('hello'), '[HELLO]');
  });

  it('支持类型转换步骤', async () => {
    const pipeline = new PipelineBuilder<number>()
      .pipe(n => String(n))
      .pipe(s => s + '!')
      .build();
    assert.equal(await pipeline(42), '42!');
  });

  it('空管道原样返回输入', async () => {
    const pipeline = new PipelineBuilder<string>().build();
    assert.equal(await pipeline('test'), 'test');
  });

  it('步骤中抛出的错误会传播', async () => {
    const pipeline = new PipelineBuilder<number>()
      .pipe(x => { if (x < 0) throw new Error('negative'); return x; })
      .build();
    await assert.rejects(() => pipeline(-1), /negative/);
  });

  it('可以复用 builder 构建多个管道', async () => {
    const builder = new PipelineBuilder<number>().pipe(x => x * 2);
    const p1 = builder.pipe(x => x + 1).build();
    const p2 = builder.pipe(x => x - 1).build();
    assert.equal(await p1(3), 7); // 3*2+1=7
    assert.equal(await p2(3), 5); // 3*2-1=5
  });
});
