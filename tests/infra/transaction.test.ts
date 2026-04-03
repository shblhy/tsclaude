/**
 * 第1层：基础设施层 - Transaction 测试
 *
 * 测试事务管理器的核心功能：
 * - 事务提交
 * - 事务回滚
 * - 嵌套事务
 * - 错误处理
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Transaction } from '../../src/infra/transaction.js';

describe('Transaction', () => {
  it('should commit operations', async () => {
    const results: string[] = [];
    const tx = new Transaction();

    tx.add(
      async () => { results.push('op1'); },
      async () => { results.splice(results.indexOf('op1'), 1); }
    );

    tx.add(
      async () => { results.push('op2'); },
      async () => { results.splice(results.indexOf('op2'), 1); }
    );

    await tx.commit();
    assert.deepStrictEqual(results, ['op1', 'op2']);
  });

  it('should rollback on error', async () => {
    const results: string[] = [];
    const tx = new Transaction();

    tx.add(
      async () => { results.push('op1'); },
      async () => { results.splice(results.indexOf('op1'), 1); }
    );

    tx.add(
      async () => { throw new Error('fail'); },
      async () => {}
    );

    await assert.rejects(tx.commit(), /fail/);
    assert.deepStrictEqual(results, []);
  });

  it('should support nested transactions', async () => {
    const results: string[] = [];
    const parent = new Transaction();
    const child = new Transaction();

    parent.add(
      async () => { results.push('parent'); },
      async () => { results.splice(results.indexOf('parent'), 1); }
    );

    child.add(
      async () => { results.push('child'); },
      async () => { results.splice(results.indexOf('child'), 1); }
    );

    parent.addNested(child);
    await parent.commit();
    assert.deepStrictEqual(results, ['parent', 'child']);
  });
});
