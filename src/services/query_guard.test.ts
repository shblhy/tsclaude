import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { QueryGuard } from './query_guard.js';

describe('QueryGuard', () => {
  describe('reserve', () => {
    it('reserves from idle state returns true', () => {
      const guard = new QueryGuard();
      assert.equal(guard.reserve(), true);
    });

    it('reserve while dispatching returns false', () => {
      const guard = new QueryGuard();
      guard.reserve();
      assert.equal(guard.reserve(), false);
    });

    it('reserve while running returns false', () => {
      const guard = new QueryGuard();
      guard.tryStart();
      assert.equal(guard.reserve(), false);
    });

    it('isActive true after reserve', () => {
      const guard = new QueryGuard();
      guard.reserve();
      assert.equal(guard.isActive, true);
    });
  });

  describe('cancelReservation', () => {
    it('cancel from dispatching returns to idle', () => {
      const guard = new QueryGuard();
      guard.reserve();
      guard.cancelReservation();
      assert.equal(guard.isActive, false);
    });

    it('cancel from idle is no-op', () => {
      const guard = new QueryGuard();
      guard.cancelReservation(); // should not throw
      assert.equal(guard.isActive, false);
    });

    it('reserve again after cancel', () => {
      const guard = new QueryGuard();
      guard.reserve();
      guard.cancelReservation();
      assert.equal(guard.reserve(), true);
    });
  });

  describe('tryStart', () => {
    it('tryStart from idle returns generation number', () => {
      const guard = new QueryGuard();
      const gen = guard.tryStart();
      assert.ok(gen !== null);
      assert.equal(typeof gen, 'number');
    });

    it('tryStart from dispatching returns generation number', () => {
      const guard = new QueryGuard();
      guard.reserve();
      const gen = guard.tryStart();
      assert.ok(gen !== null);
    });

    it('tryStart while running returns null', () => {
      const guard = new QueryGuard();
      guard.tryStart();
      assert.equal(guard.tryStart(), null);
    });

    it('generation increments on each tryStart', () => {
      const guard = new QueryGuard();
      const gen1 = guard.tryStart()!;
      guard.forceEnd(); // increments generation again
      const gen2 = guard.tryStart()!;
      // gen2 > gen1 (forceEnd also increments, so gen2 = gen1 + 2)
      assert.ok(gen2 > gen1);
    });

    it('isActive true after tryStart', () => {
      const guard = new QueryGuard();
      guard.tryStart();
      assert.equal(guard.isActive, true);
    });
  });

  describe('end', () => {
    it('end with correct generation returns true', () => {
      const guard = new QueryGuard();
      const gen = guard.tryStart()!;
      assert.equal(guard.end(gen), true);
    });

    it('end with stale generation returns false', () => {
      const guard = new QueryGuard();
      const gen = guard.tryStart()!;
      guard.forceEnd();
      assert.equal(guard.end(gen), false);
    });

    it('idle after successful end', () => {
      const guard = new QueryGuard();
      const gen = guard.tryStart()!;
      guard.end(gen);
      assert.equal(guard.isActive, false);
    });

    it('end from idle returns false', () => {
      const guard = new QueryGuard();
      assert.equal(guard.end(0), false);
    });
  });

  describe('forceEnd', () => {
    it('forceEnd running query makes idle', () => {
      const guard = new QueryGuard();
      guard.tryStart();
      guard.forceEnd();
      assert.equal(guard.isActive, false);
    });

    it('forceEnd increments generation', () => {
      const guard = new QueryGuard();
      const gen1 = guard.tryStart()!;
      guard.forceEnd();
      assert.ok(guard.generation > gen1);
    });

    it('forceEnd from idle is no-op', () => {
      const guard = new QueryGuard();
      const gen = guard.generation;
      guard.forceEnd();
      assert.equal(guard.isActive, false);
      assert.equal(guard.generation, gen);
    });

    it('stale end fails after forceEnd', () => {
      const guard = new QueryGuard();
      const gen = guard.tryStart()!;
      guard.forceEnd();
      assert.equal(guard.end(gen), false);
    });
  });

  describe('getSnapshot', () => {
    it('getSnapshot false when idle', () => {
      const guard = new QueryGuard();
      assert.equal(guard.getSnapshot(), false);
    });

    it('getSnapshot true when running', () => {
      const guard = new QueryGuard();
      guard.tryStart();
      assert.equal(guard.getSnapshot(), true);
    });

    it('getSnapshot true when dispatching', () => {
      const guard = new QueryGuard();
      guard.reserve();
      assert.equal(guard.getSnapshot(), true);
    });
  });

  describe('subscribe', () => {
    it('subscribe notified on reserve', () => {
      const guard = new QueryGuard();
      let notified = 0;
      guard.subscribe(() => notified++);
      guard.reserve();
      assert.equal(notified, 1);
    });

    it('subscribe notified on tryStart', () => {
      const guard = new QueryGuard();
      let notified = 0;
      guard.subscribe(() => notified++);
      guard.tryStart();
      assert.equal(notified, 1);
    });

    it('subscribe notified on end', () => {
      const guard = new QueryGuard();
      let notified = 0;
      guard.subscribe(() => notified++);
      const gen = guard.tryStart()!;
      notified = 0;
      guard.end(gen);
      assert.equal(notified, 1);
    });
  });
});
