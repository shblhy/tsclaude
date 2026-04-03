import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  renderProgressBar,
  renderSegmentedBar,
  visualizeContextWindow,
} from './context_visualization.js';

describe('renderProgressBar', () => {
  it('full bar when ratio is 1', () => {
    const bar = renderProgressBar(1, 10);
    assert.equal(bar, '██████████');
  });

  it('empty bar when ratio is 0', () => {
    const bar = renderProgressBar(0, 10);
    assert.equal(bar, '░░░░░░░░░░');
  });

  it('half bar when ratio is 0.5', () => {
    const bar = renderProgressBar(0.5, 10);
    assert.equal(bar, '█████░░░░░');
  });

  it('length equals width', () => {
    const bar = renderProgressBar(0.3, 20);
    // Count characters: each █ and ░ is a multi-byte unicode char, but length in JS counts code points
    const chars = [...bar]; // spread to get actual character count
    assert.equal(chars.length, 20);
  });

  it('clamps ratio above 1', () => {
    const bar = renderProgressBar(2, 8);
    assert.equal(bar, '████████');
  });

  it('clamps ratio below 0', () => {
    const bar = renderProgressBar(-0.5, 8);
    assert.equal(bar, '░░░░░░░░');
  });
});

describe('renderSegmentedBar', () => {
  it('empty segments returns empty chars', () => {
    const bar = renderSegmentedBar([], 10);
    const chars = [...bar];
    assert.equal(chars.length, 10);
  });

  it('zero total tokens returns empty chars', () => {
    const bar = renderSegmentedBar(
      [{ label: 'A', tokens: 0, color: '█' }],
      10,
    );
    const chars = [...bar];
    assert.equal(chars.length, 10);
  });

  it('total bar length equals width', () => {
    const segments = [
      { label: 'A', tokens: 300, color: '█' },
      { label: 'B', tokens: 700, color: '▓' },
    ];
    const bar = renderSegmentedBar(segments, 20);
    const chars = [...bar];
    assert.equal(chars.length, 20);
  });

  it('single segment fills entire bar', () => {
    const segments = [{ label: 'A', tokens: 100, color: 'X' }];
    const bar = renderSegmentedBar(segments, 5);
    assert.equal(bar, 'XXXXX');
  });

  it('two segments proportional fill', () => {
    const segments = [
      { label: 'A', tokens: 500, color: 'A' },
      { label: 'B', tokens: 500, color: 'B' },
    ];
    const bar = renderSegmentedBar(segments, 10);
    const chars = [...bar];
    assert.equal(chars.length, 10);
    assert.ok(chars.includes('A'));
    assert.ok(chars.includes('B'));
  });
});

describe('visualizeContextWindow', () => {
  it('empty message for empty segments', () => {
    const result = visualizeContextWindow([], { windowSize: 1000 });
    assert.ok(result.includes('空'));
  });

  it('includes title line', () => {
    const segments = [{ label: '历史消息', tokens: 500, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('上下文'));
  });

  it('shows percentage', () => {
    const segments = [{ label: '历史消息', tokens: 500, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('50%'));
  });

  it('shows token counts', () => {
    const segments = [{ label: '历史消息', tokens: 500, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('500'));
    assert.ok(result.includes('1'));
  });

  it('shows warning for high usage (>=80%)', () => {
    const segments = [{ label: '历史消息', tokens: 900, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('警告') || result.includes('!'));
  });

  it('no warning for low usage', () => {
    const segments = [{ label: '历史消息', tokens: 100, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(!result.includes('警告'));
  });

  it('shows segmented bar for multiple segments', () => {
    const segments = [
      { label: '系统提示', tokens: 200, color: '█' },
      { label: '历史消息', tokens: 500, color: '▓' },
    ];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('分段'));
  });

  it('respects custom barWidth', () => {
    const segments = [{ label: '历史消息', tokens: 500, color: '█' }];
    const result20 = visualizeContextWindow(segments, { windowSize: 1000, barWidth: 20 });
    const result60 = visualizeContextWindow(segments, { windowSize: 1000, barWidth: 60 });
    // wider bar has more fill characters
    assert.ok(result60.length > result20.length);
  });

  it('shows 0% for empty tokens', () => {
    const segments = [{ label: '历史消息', tokens: 0, color: '█' }];
    const result = visualizeContextWindow(segments, { windowSize: 1000 });
    assert.ok(result.includes('0%'));
  });
});
