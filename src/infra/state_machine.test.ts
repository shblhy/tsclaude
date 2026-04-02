import { describe, it } from 'node:test';
import assert from 'node:assert';
import { StateMachine } from './state_machine';

describe('StateMachine', () => {
  it('should initialize with initial state', () => {
    const sm = new StateMachine('idle');
    assert.strictEqual(sm.getState(), 'idle');
  });

  it('should transition between states', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');
    sm.addTransition('running', 'stop', 'idle');

    sm.transition('start');
    assert.strictEqual(sm.getState(), 'running');

    sm.transition('stop');
    assert.strictEqual(sm.getState(), 'idle');
  });

  it('should throw on invalid transition', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');

    assert.throws(
      () => sm.transition('stop'),
      /Invalid transition/
    );
  });

  it('should check if transition is valid', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');

    assert.strictEqual(sm.canTransition('start'), true);
    assert.strictEqual(sm.canTransition('stop'), false);
  });

  it('should call callback on transition', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');

    const transitions: Array<[string, string, string]> = [];
    sm.onTransition((from, event, to) => {
      transitions.push([from, event, to]);
    });

    sm.transition('start');
    assert.deepStrictEqual(transitions, [['idle', 'start', 'running']]);
  });

  it('should handle multiple transitions from same state', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');
    sm.addTransition('idle', 'pause', 'paused');

    sm.transition('start');
    assert.strictEqual(sm.getState(), 'running');
  });

  it('should handle complex state graph', () => {
    const sm = new StateMachine('idle');
    sm.addTransition('idle', 'start', 'running');
    sm.addTransition('running', 'pause', 'paused');
    sm.addTransition('paused', 'resume', 'running');
    sm.addTransition('running', 'stop', 'idle');
    sm.addTransition('paused', 'stop', 'idle');

    sm.transition('start');
    assert.strictEqual(sm.getState(), 'running');

    sm.transition('pause');
    assert.strictEqual(sm.getState(), 'paused');

    sm.transition('resume');
    assert.strictEqual(sm.getState(), 'running');

    sm.transition('stop');
    assert.strictEqual(sm.getState(), 'idle');
  });
});
