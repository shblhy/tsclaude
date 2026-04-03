import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TimeSeriesAggregator } from './time_series_aggregator.ts';

describe('TimeSeriesAggregator', () => {
  it('returns null summary for empty data', () => {
    const agg = new TimeSeriesAggregator();
    assert.equal(agg.summary(), null);
  });

  it('computes correct summary stats', () => {
    const agg = new TimeSeriesAggregator();
    agg.addAll([
      { timestamp: 100, value: 10 },
      { timestamp: 200, value: 20 },
      { timestamp: 300, value: 30 },
    ]);
    const s = agg.summary()!;
    assert.equal(s.count, 3);
    assert.equal(s.sum, 60);
    assert.equal(s.min, 10);
    assert.equal(s.max, 30);
    assert.equal(s.avg, 20);
  });

  it('aggregates into buckets', () => {
    const agg = new TimeSeriesAggregator();
    agg.addAll([
      { timestamp: 0, value: 5 },
      { timestamp: 100, value: 10 },
      { timestamp: 1000, value: 20 },
      { timestamp: 1100, value: 30 },
    ]);
    const buckets = agg.aggregate(500);
    assert.equal(buckets.length, 2);
    assert.equal(buckets[0].sum, 15);
    assert.equal(buckets[1].sum, 50);
  });

  it('getSize returns number of data points', () => {
    const agg = new TimeSeriesAggregator();
    agg.add({ timestamp: 1, value: 1 });
    agg.add({ timestamp: 2, value: 2 });
    assert.equal(agg.getSize(), 2);
  });

  it('clear removes all data', () => {
    const agg = new TimeSeriesAggregator();
    agg.add({ timestamp: 1, value: 1 });
    agg.clear();
    assert.equal(agg.getSize(), 0);
    assert.equal(agg.summary(), null);
  });
});
