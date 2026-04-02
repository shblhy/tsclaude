/**
 * 第3层：服务层 - 权限拒绝追踪
 *
 * 对应 Claude Code 的 src/utils/permissions/denialTracking.ts
 *
 * 核心职责：
 * - 追踪权限分类器的连续拒绝和总拒绝次数
 * - 当拒绝过多时自动降级为提示模式
 * - 不可变状态：每次操作返回新对象
 */

export type DenialTrackingState = {
  consecutiveDenials: number;
  totalDenials: number;
};

export const DENIAL_LIMITS = {
  maxConsecutive: 3,
  maxTotal: 20,
} as const;

export function createDenialTrackingState(): DenialTrackingState {
  return {
    consecutiveDenials: 0,
    totalDenials: 0,
  };
}

export function recordDenial(state: DenialTrackingState): DenialTrackingState {
  return {
    ...state,
    consecutiveDenials: state.consecutiveDenials + 1,
    totalDenials: state.totalDenials + 1,
  };
}

export function recordSuccess(state: DenialTrackingState): DenialTrackingState {
  if (state.consecutiveDenials === 0) return state;
  return {
    ...state,
    consecutiveDenials: 0,
  };
}

export function shouldFallbackToPrompting(state: DenialTrackingState): boolean {
  return (
    state.consecutiveDenials >= DENIAL_LIMITS.maxConsecutive ||
    state.totalDenials >= DENIAL_LIMITS.maxTotal
  );
}
