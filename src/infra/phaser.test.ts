import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Phaser } from './phaser';

describe('Phaser', () => {
  it('should allow single party to arrive and advance', async () => {
    const phaser = new Phaser(1);
    assert.strictEqual(phaser.getPhase(), 0);

    await phaser.arriveAndAwaitAdvance();
    assert.strictEqual(phaser.getPhase(), 1);
  });

  it('should wait for all parties before advancing', async () => {
    const phaser = new Phaser(3);
    const results: number[] = [];

    const p1 = phaser.arriveAndAwaitAdvance().then(() => results.push(1));
    const p2 = phaser.arriveAndAwaitAdvance().then(() => results.push(2));

    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(results.length, 0);

    const p3 = phaser.arriveAndAwaitAdvance().then(() => results.push(3));
    await Promise.all([p1, p2, p3]);

    assert.strictEqual(results.length, 3);
    assert.strictEqual(phaser.getPhase(), 1);
  });

  it('should support multiple phases', async () => {
    const phaser = new Phaser(2);

    const p1 = (async () => {
      await phaser.arriveAndAwaitAdvance();
      await phaser.arriveAndAwaitAdvance();
    })();

    const p2 = (async () => {
      await phaser.arriveAndAwaitAdvance();
      await phaser.arriveAndAwaitAdvance();
    })();

    await Promise.all([p1, p2]);
    assert.strictEqual(phaser.getPhase(), 2);
  });

  it('should allow arrive without waiting', () => {
    const phaser = new Phaser(2);
    const phase = phaser.arrive();
    assert.strictEqual(phase, 0);
    assert.strictEqual(phaser.getRegisteredParties(), 2);
  });

  it('should support dynamic registration', async () => {
    const phaser = new Phaser(1);

    phaser.register();
    assert.strictEqual(phaser.getRegisteredParties(), 2);

    const p1 = phaser.arriveAndAwaitAdvance();
    const p2 = phaser.arriveAndAwaitAdvance();

    await Promise.all([p1, p2]);
    assert.strictEqual(phaser.getPhase(), 1);
  });

  it('should support deregistration', () => {
    const phaser = new Phaser(3);
    phaser.arriveAndDeregister();
    assert.strictEqual(phaser.getRegisteredParties(), 2);
  });

  it('should terminate when all parties deregister', async () => {
    const phaser = new Phaser(2);

    phaser.arriveAndDeregister();
    phaser.arriveAndDeregister();

    assert.strictEqual(phaser.isTerminated(), true);
  });

  it('should get unarrived parties count', async () => {
    const phaser = new Phaser(3);
    assert.strictEqual(phaser.getUnarrivedParties(), 3);

    phaser.arrive();
    assert.strictEqual(phaser.getUnarrivedParties(), 2);

    phaser.arrive();
    assert.strictEqual(phaser.getUnarrivedParties(), 1);
  });
});
