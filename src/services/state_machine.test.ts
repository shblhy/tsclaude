import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StateMachine } from './state_machine.ts';

describe('StateMachine', () => {
  type TrafficState = 'red' | 'green' | 'yellow';
  type TrafficEvent = 'timer' | 'emergency';

  const transitions = [
    { from: 'red', event: 'timer', to: 'green' },
    { from: 'green', event: 'timer', to: 'yellow' },
    { from: 'yellow', event: 'timer', to: 'red' },
    { from: 'green', event: 'emergency', to: 'red' },
    { from: 'yellow', event: 'emergency', to: 'red' },
  ];

  it('starts in initial state', () => {
    const sm = new StateMachine<TrafficState, TrafficEvent>('red', transitions);
    assert.equal(sm.current(), 'red');
  });

  it('transitions to correct state on event', () => {
    const sm = new StateMachine<TrafficState, TrafficEvent>('red', transitions);
    sm.send('timer');
    assert.equal(sm.current(), 'green');
    sm.send('timer');
    assert.equal(sm.current(), 'yellow');
  });

  it('returns false for invalid transition', () => {
    const sm = new StateMachine<TrafficState, TrafficEvent>('red', transitions);
    assert.equal(sm.send('emergency'), false);
    assert.equal(sm.current(), 'red');
  });

  it('returns true for valid transition', () => {
    const sm = new StateMachine<TrafficState, TrafficEvent>('red', transitions);
    assert.equal(sm.send('timer'), true);
  });

  it('canSend checks if transition is possible', () => {
    const sm = new StateMachine<TrafficState, TrafficEvent>('green', transitions);
    assert.equal(sm.canSend('emergency'), true);
    assert.equal(sm.canSend('timer'), true);
  });

  it('notifies onTransition callback', () => {
    const log: string[] = [];
    const sm = new StateMachine<TrafficState, TrafficEvent>('red', transitions, {
      onTransition: (from, event, to) => log.push(`${from}-${event}-${to}`),
    });
    sm.send('timer');
    assert.deepEqual(log, ['red-timer-green']);
  });
});
