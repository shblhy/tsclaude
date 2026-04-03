/**
 * StreamingCostEstimator 测试
 *
 * 对应 Claude Code 的实时 token 成本显示功能
 * 在流式响应过程中实时估算 API 调用成本
 */
import { describe, it, expect } from 'vitest';
import { StreamingCostEstimator, ModelPricing, DEFAULT_PRICING } from './streaming_cost_estimator.js';

describe('StreamingCostEstimator', () => {
  describe('基本成本计算', () => {
    it('零 token 时成本为 0', () => {
      const estimator = new StreamingCostEstimator();
      expect(estimator.estimateCost(0, 0)).toBe(0);
    });

    it('只有输入 token 时按输入价格计算', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      // 1_000_000 input tokens = $3.00
      const cost = estimator.estimateCost(1_000_000, 0);
      expect(cost).toBeCloseTo(3.0, 4);
    });

    it('只有输出 token 时按输出价格计算', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      // 1_000_000 output tokens = $15.00
      const cost = estimator.estimateCost(0, 1_000_000);
      expect(cost).toBeCloseTo(15.0, 4);
    });

    it('同时有输入和输出 token 时分别计算并相加', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      // 500_000 input = $1.50, 100_000 output = $1.50
      const cost = estimator.estimateCost(500_000, 100_000);
      expect(cost).toBeCloseTo(3.0, 4);
    });

    it('小量 token 精度正确', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      // 1000 input tokens = $0.003
      const cost = estimator.estimateCost(1000, 0);
      expect(cost).toBeCloseTo(0.003, 6);
    });
  });

  describe('默认定价', () => {
    it('使用默认定价时成本非负', () => {
      const estimator = new StreamingCostEstimator();
      expect(estimator.estimateCost(1000, 1000)).toBeGreaterThan(0);
    });

    it('DEFAULT_PRICING 有合理的正数价格', () => {
      expect(DEFAULT_PRICING.inputPerMToken).toBeGreaterThan(0);
      expect(DEFAULT_PRICING.outputPerMToken).toBeGreaterThan(0);
    });

    it('输出价格高于输入价格（Claude 定价惯例）', () => {
      expect(DEFAULT_PRICING.outputPerMToken).toBeGreaterThan(DEFAULT_PRICING.inputPerMToken);
    });
  });

  describe('缓存 token 折扣', () => {
    it('缓存命中 token 应用折扣后成本更低', () => {
      const pricing: ModelPricing = {
        inputPerMToken: 3.0,
        outputPerMToken: 15.0,
        cacheReadPerMToken: 0.3, // 10% 折扣
      };
      const estimator = new StreamingCostEstimator(pricing);
      const normalCost = estimator.estimateCost(1_000_000, 0);
      const cachedCost = estimator.estimateCost(0, 0, 1_000_000);
      expect(cachedCost).toBeLessThan(normalCost);
    });

    it('无 cacheReadPerMToken 时缓存 token 按输入价格计算', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      const normalCost = estimator.estimateCost(1_000_000, 0);
      const cachedCost = estimator.estimateCost(0, 0, 1_000_000);
      expect(cachedCost).toBeCloseTo(normalCost, 4);
    });
  });

  describe('格式化显示', () => {
    it('小于 0.01 美元显示为 <$0.01', () => {
      const estimator = new StreamingCostEstimator();
      expect(estimator.formatCost(0.005)).toBe('<$0.01');
    });

    it('正常金额显示带 $ 和小数点', () => {
      const estimator = new StreamingCostEstimator();
      const formatted = estimator.formatCost(1.5);
      expect(formatted).toMatch(/^\$\d+\.\d+$/);
    });

    it('零成本显示为 $0.00', () => {
      const estimator = new StreamingCostEstimator();
      expect(estimator.formatCost(0)).toBe('$0.00');
    });

    it('大额成本格式正确', () => {
      const estimator = new StreamingCostEstimator();
      const formatted = estimator.formatCost(12.345);
      expect(formatted).toBe('$12.35');
    });
  });

  describe('累计统计', () => {
    it('可以累计多次调用的成本', () => {
      const pricing: ModelPricing = { inputPerMToken: 3.0, outputPerMToken: 15.0 };
      const estimator = new StreamingCostEstimator(pricing);
      estimator.addUsage(1000, 500);
      estimator.addUsage(2000, 1000);
      const total = estimator.getTotalCost();
      const expected = estimator.estimateCost(3000, 1500);
      expect(total).toBeCloseTo(expected, 6);
    });

    it('reset 后累计清零', () => {
      const estimator = new StreamingCostEstimator();
      estimator.addUsage(1000, 500);
      estimator.reset();
      expect(estimator.getTotalCost()).toBe(0);
    });

    it('getTotalTokens 返回累计 token 数', () => {
      const estimator = new StreamingCostEstimator();
      estimator.addUsage(1000, 500);
      estimator.addUsage(200, 100);
      const { inputTokens, outputTokens } = estimator.getTotalTokens();
      expect(inputTokens).toBe(1200);
      expect(outputTokens).toBe(600);
    });
  });
});
