import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StateMachine } from './state_machine.ts';

type TrafficState = 'red' | 'yellow' | 'green';
type TrafficEvent = 'timer' | 'emergency';

describe('StateMachine', () => {
  function makeTrafficLight() {
    return new StateMachine<TrafficState, TrafficEvent>('red', [
      { from: 'red', event: 'timer', to: 'green' },
      { from: 'green', event: 'timer', to: 'yellow' },
      { from: 'yellow', event: 'timer', to: 'red' },
      { from: 'green', event: 'emergency', to: 'red' },
    ]);
  }

  it('starts in initial state', () => {
    const sm = makeTrafficLight();
    assert.equal(sm.getState(), 'red');
  });

  it('transitions on valid event', () => {
    const sm = makeTrafficLight();
    assert.equal(sm.dispatch('timer'), true);
    assert.equal(sm.getState(), 'green');
  });

  it('returns false for invalid event', () => {
    const sm = makeTrafficLight();
    assert.equal(sm.dispatch('emergency'), false);
    assert.equal(sm.getState(), 'red');
  });

  it('follows full cycle', () => {
    const sm = makeTrafficLight();
    sm.dispatch('timer'); // red -> green
    sm.dispatch('timer'); // green -> yellow
    sm.dispatch('timer'); // yellow -> red
    assert.equal(sm.getState(), 'red');
  });

  it('can() checks if event is available', () => {
    const sm = makeTrafficLight();
    assert.equal(sm.can('timer'), true);
    assert.equal(sm.can('emergency'), false);
  });

  it('availableEvents lists valid events', () => {
    const sm = makeTrafficLight();
    sm.dispatch('timer'); // now green
    const events = sm.availableEvents().sort();
    assert.deepEqual(events, ['emergency', 'timer']);
  });

  it('records history', () => {
    const sm = makeTrafficLight();
    sm.dispatch('timer');
    const h = sm.getHistory();
    assert.equal(h.length, 1);
    assert.equal(h[0].from, 'red');
    assert.equal(h[0].to, 'green');
  });

  it('calls action on transition', () => {
    let called = false;
    const sm = new StateMachine<'a' | 'b', 'go'>('a', [
      { from: 'a', event: 'go', to: 'b', action: () => { called = true; } }
    ]);
    sm.dispatch('go');
    assert.equal(called, true);
  });

  it('guard prevents transition', () => {
    const sm = new StateMachine<'a' | 'b', 'go'>('a', [
      { from: 'a', event: 'go', to: 'b', guard: () => false }
    ]);
    assert.equal(sm.dispatch('go'), false);
    assert.equal(sm.getState(), 'a');
  });
});
