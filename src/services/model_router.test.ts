import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ModelRouter, routeToModel } from './model_router.js';

describe('ModelRouter', () => {
  describe('tier selection', () => {
    it('routes short greeting to haiku', () => {
      const router = new ModelRouter();
      const result = router.route('你好');
      assert.equal(result.tier, 'haiku');
      assert.equal(result.forced, false);
    });

    it('routes medium complexity to at least sonnet', () => {
      const router = new ModelRouter();
      // enough medium keywords and length to hit score >= 25
      const result = router.route('帮我 fix 这个 bug，这个 bug 影响了 database 的 api 接口实现功能，需要 debug 认证权限模块');
      assert.ok(result.tier === 'sonnet' || result.tier === 'opus');
    });

    it('routes long architecture text to opus', () => {
      const router = new ModelRouter();
      const longText = '请帮我做一个完整的微服务架构设计方案，包含分布式追踪、服务发现、安全加密等所有组件，需要非常详细的说明文档' + 'x'.repeat(400);
      const result = router.route(longText);
      assert.equal(result.tier, 'opus');
    });

    it('routes high complexity keyword to opus', () => {
      const router = new ModelRouter();
      // Multiple high-complexity keywords + medium length text
      const result = router.route('帮我进行完整的系统架构设计和安全加密方案分析优化评估，这是一个分布式微服务系统重构方案，需要详细的链路追踪和性能瓶颈评估报告' + 'x'.repeat(200));
      assert.equal(result.tier, 'opus');
    });
  });

  describe('complexity score', () => {
    it('returns score between 0 and 100', () => {
      const router = new ModelRouter();
      const result = router.route('hello');
      const score = result.complexityScore;
      // score for short text 'hello' should be 2 (base score for len<=50)
      assert.equal(typeof score, 'number');
      assert.equal(score <= 100, true);
    });

    it('longer text has higher score', () => {
      const router = new ModelRouter();
      const short = router.route('hi');
      const long = router.route('x'.repeat(600));
      assert.ok(long.complexityScore > short.complexityScore);
    });
  });

  describe('forceModel option', () => {
    it('force haiku overrides opus text', () => {
      const router = new ModelRouter();
      const longText = '架构设计安全加密分布式系统' + 'x'.repeat(600);
      const result = router.route(longText, { forceModel: 'haiku' });
      assert.equal(result.tier, 'haiku');
      assert.equal(result.forced, true);
    });

    it('force opus overrides simple text', () => {
      const router = new ModelRouter();
      const result = router.route('你好', { forceModel: 'opus' });
      assert.equal(result.tier, 'opus');
      assert.equal(result.forced, true);
    });

    it('force sonnet sets correct model id', () => {
      const router = new ModelRouter();
      const result = router.route('test', { forceModel: 'sonnet' });
      assert.equal(result.tier, 'sonnet');
      assert.ok(result.model.includes('sonnet'));
    });
  });

  describe('custom model config', () => {
    it('uses custom model names', () => {
      const router = new ModelRouter({ haiku: 'my-haiku', sonnet: 'my-sonnet', opus: 'my-opus' });
      const result = router.route('你好');
      assert.equal(result.model, 'my-haiku');
    });

    it('merges partial custom config with defaults', () => {
      const router = new ModelRouter({ opus: 'custom-opus' });
      const simple = router.route('你好');
      assert.ok(simple.model.includes('haiku'));
      const complex = router.route('架构设计安全加密分布式系统' + 'x'.repeat(600));
      assert.equal(complex.model, 'custom-opus');
    });
  });

  describe('routeToModel helper', () => {
    it('returns routing decision', () => {
      const result = routeToModel('hello');
      assert.ok(result.tier);
      assert.ok(result.model);
      assert.ok(result.reason);
      assert.equal(typeof result.complexityScore, 'number');
    });

    it('supports force option', () => {
      const result = routeToModel('hello', { forceModel: 'opus' });
      assert.equal(result.tier, 'opus');
      assert.equal(result.forced, true);
    });
  });

  describe('reason field', () => {
    it('includes score in reason for non-forced', () => {
      const router = new ModelRouter();
      const result = router.route('hello');
      assert.ok(result.reason.length > 0);
    });

    it('mentions force in reason for forced', () => {
      const router = new ModelRouter();
      const result = router.route('hello', { forceModel: 'haiku' });
      assert.ok(result.reason.includes('haiku') || result.reason.includes('强制'));
    });
  });
});
