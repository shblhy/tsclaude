import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StateMachineRunner } from './state_machine_runner.ts';

describe('StateMachineRunner', () => {
  function buildTrafficLight() {
    return new StateMachineRunner({
      initial: 'red',
      transitions: [
        { from: 'red', event: 'go', to: 'green' },
        { from: 'green', event: 'slow', to: 'yellow' },
        { from: 'yellow', event: 'stop', to: 'red' },
      ],
    });
  }

  it('starts in initial state', () => {
    const sm = buildTrafficLight();
    assert.equal(sm.current(), 'red');
  });

  it('transitions on valid event', () => {
    const sm = buildTrafficLight();
    sm.send('go');
    assert.equal(sm.current(), 'green');
  });

  it('chains transitions', () => {
    const sm = buildTrafficLight();
    sm.send('go');
    sm.send('slow');
    sm.send('stop');
    assert.equal(sm.current(), 'red');
  });

  it('throws on invalid event for current state', () => {
    const sm = buildTrafficLight();
    assert.throws(() => sm.send('stop'), /invalid transition/i);
  });

  it('canSend returns true for valid transition', () => {
    const sm = buildTrafficLight();
    assert.equal(sm.canSend('go'), true);
    assert.equal(sm.canSend('stop'), false);
  });

  it('getAvailableEvents returns valid events for current state', () => {
    const sm = buildTrafficLight();
    assert.deepEqual(sm.getAvailableEvents(), ['go']);
  });

  it('onTransition callback fires on state change', () => {
    const sm = buildTrafficLight();
    const log: string[] = [];
    sm.onTransition((from, event, to) => log.push(`${from}-${event}->${to}`));
    sm.send('go');
    assert.deepEqual(log, ['red-go->green']);
  });
});
