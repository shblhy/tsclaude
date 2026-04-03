/**
 * RequestDeduplicator 单元测试
 * TDD: 先写测试
 *
 * 请求去重器：对相同 key 的并发请求，只执行一次，共享结果
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RequestDeduplicator } from './request_deduplicator.js';

describe('RequestDeduplicator', () => {
  describe('deduplicate - basic', () => {
    it('executes single request and returns result', async () => {
      const dedup = new RequestDeduplicator();
      let calls = 0;
      const result = await dedup.deduplicate('key1', async () => {
        calls++;
        return 'value-1';
      });
      assert.equal(result, 'value-1');
      assert.equal(calls, 1);
    });

    it('executes different keys independently', async () => {
      const dedup = new RequestDeduplicator();
      let callsA = 0;
      let callsB = 0;
      const [rA, rB] = await Promise.all([
        dedup.deduplicate('A', async () => { callsA++; return 'a'; }),
        dedup.deduplicate('B', async () => { callsB++; return 'b'; }),
      ]);
      assert.equal(rA, 'a');
      assert.equal(rB, 'b');
      assert.equal(callsA, 1);
      assert.equal(callsB, 1);
    });
  });

  describe('deduplicate - concurrent same key', () => {
    it('executes factory only once for concurrent same-key requests', async () => {
      const dedup = new RequestDeduplicator();
      let calls = 0;
      const factory = async () => {
        calls++;
        await new Promise((r) => setTimeout(r, 10));
        return 'shared-value';
      };
      const [r1, r2, r3] = await Promise.all([
        dedup.deduplicate('key', factory),
        dedup.deduplicate('key', factory),
        dedup.deduplicate('key', factory),
      ]);
      assert.equal(r1, 'shared-value');
      assert.equal(r2, 'shared-value');
      assert.equal(r3, 'shared-value');
      assert.equal(calls, 1);
    });

    it('allows new request after previous completes', async () => {
      const dedup = new RequestDeduplicator();
      let calls = 0;
      const factory = async () => { calls++; return calls; };
      const r1 = await dedup.deduplicate('key', factory);
      const r2 = await dedup.deduplicate('key', factory);
      assert.equal(r1, 1);
      assert.equal(r2, 2);
      assert.equal(calls, 2);
    });
  });

  describe('error handling', () => {
    it('propagates error to all waiting requests', async () => {
      const dedup = new RequestDeduplicator();
      let calls = 0;
      const factory = async () => {
        calls++;
        await new Promise((r) => setTimeout(r, 10));
        throw new Error('fetch-failed');
      };
      const results = await Promise.allSettled([
        dedup.deduplicate('key', factory),
        dedup.deduplicate('key', factory),
      ]);
      assert.equal(results[0].status, 'rejected');
      assert.equal(results[1].status, 'rejected');
      assert.equal(calls, 1);
    });

    it('allows retry after error', async () => {
      const dedup = new RequestDeduplicator();
      let attempt = 0;
      const factory = async () => {
        attempt++;
        if (attempt === 1) throw new Error('first-fail');
        return 'ok';
      };
      await assert.rejects(() => dedup.deduplicate('key', factory));
      const result = await dedup.deduplicate('key', factory);
      assert.equal(result, 'ok');
      assert.equal(attempt, 2);
    });
  });

  describe('hasPending', () => {
    it('returns false when no pending request', () => {
      const dedup = new RequestDeduplicator();
      assert.equal(dedup.hasPending('key'), false);
    });

    it('returns true while request is in-flight', async () => {
      const dedup = new RequestDeduplicator();
      let resolve!: (v: string) => void;
      const p = dedup.deduplicate('key', () => new Promise<string>((r) => { resolve = r; }));
      assert.equal(dedup.hasPending('key'), true);
      resolve('done');
      await p;
      assert.equal(dedup.hasPending('key'), false);
    });
  });
});
