/**
 * 第1层：基础设施层 - lazy 延迟初始化工厂
 *
 * 对应 Claude Code 的 lazySchema.ts
 *
 * 核心职责：
 * - 延迟构造：首次调用才执行工厂函数
 * - 缓存结果：后续调用直接返回缓存值
 * - 异常安全：工厂抛异常不缓存，允许重试
 */

/**
 * 创建延迟初始化的值获取器
 * 工厂函数仅在首次调用时执行，结果被缓存
 * 如果工厂抛出异常，不缓存结果，下次调用会重试
 */
export function lazy<T>(factory: () => T): () => T {
  let cached: T;
  let initialized = false;
  return () => {
    if (!initialized) {
      // 工厂抛异常时不设 initialized，允许重试
      const value = factory();
      cached = value;
      initialized = true;
    }
    return cached;
  };
}
