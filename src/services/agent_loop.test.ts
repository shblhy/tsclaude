/**
 * 测试：AgentLoop - 代理循环控制器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { AgentLoop } from './agent_loop';

describe('AgentLoop', () => {
  let loop: AgentLoop;

  beforeEach(() => {
    loop = new AgentLoop({ maxTurns: 5 });
  });

  it('should track turn count', () => {
    expect(loop.getCurrentTurn()).toBe(0);
    loop.incrementTurn();
    expect(loop.getCurrentTurn()).toBe(1);
  });

  it('should detect max turns reached', () => {
    for (let i = 0; i < 5; i++) {
      loop.incrementTurn();
    }
    expect(loop.isMaxTurnsReached()).toBe(true);
  });

  it('should allow continuation within limit', () => {
    loop.start();
    loop.incrementTurn();
    loop.incrementTurn();
    expect(loop.canContinue()).toBe(true);
  });

  it('should stop when max turns exceeded', () => {
    for (let i = 0; i < 6; i++) {
      loop.incrementTurn();
    }
    expect(loop.canContinue()).toBe(false);
  });

  it('should reset turn counter', () => {
    loop.incrementTurn();
    loop.incrementTurn();
    loop.reset();
    expect(loop.getCurrentTurn()).toBe(0);
  });

  it('should track loop status', () => {
    expect(loop.getStatus()).toBe('idle');
    loop.start();
    expect(loop.getStatus()).toBe('running');
    loop.stop();
    expect(loop.getStatus()).toBe('stopped');
  });
});
