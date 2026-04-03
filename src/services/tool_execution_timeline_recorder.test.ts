import { describe, it, expect } from 'vitest';
import { ToolExecutionTimelineRecorder } from './tool_execution_timeline_recorder';

describe('ToolExecutionTimelineRecorder', () => {
  describe('record / getEntries', () => {
    it('stores recorded execution entry', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'Bash', startMs: 1000, endMs: 1200, success: true });
      expect(recorder.getEntries().length).toBe(1);
    });

    it('preserves insertion order', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'Read', startMs: 0, endMs: 50, success: true });
      recorder.record({ toolName: 'Write', startMs: 60, endMs: 120, success: true });
      expect(recorder.getEntries()[0].toolName).toBe('Read');
      expect(recorder.getEntries()[1].toolName).toBe('Write');
    });
  });

  describe('totalDuration', () => {
    it('sums all execution durations', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'A', startMs: 0, endMs: 100, success: true });
      recorder.record({ toolName: 'B', startMs: 100, endMs: 150, success: true });
      expect(recorder.totalDuration()).toBe(150);
    });

    it('returns 0 when empty', () => {
      expect(new ToolExecutionTimelineRecorder().totalDuration()).toBe(0);
    });
  });

  describe('longestExecution', () => {
    it('returns entry with max duration', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'fast', startMs: 0, endMs: 10, success: true });
      recorder.record({ toolName: 'slow', startMs: 0, endMs: 500, success: true });
      expect(recorder.longestExecution()?.toolName).toBe('slow');
    });

    it('returns null when empty', () => {
      expect(new ToolExecutionTimelineRecorder().longestExecution()).toBeNull();
    });
  });

  describe('failureCount', () => {
    it('counts failed entries', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'A', startMs: 0, endMs: 10, success: false });
      recorder.record({ toolName: 'B', startMs: 0, endMs: 10, success: true });
      recorder.record({ toolName: 'C', startMs: 0, endMs: 10, success: false });
      expect(recorder.failureCount()).toBe(2);
    });
  });

  describe('filterByTool', () => {
    it('returns only entries for given tool', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'Bash', startMs: 0, endMs: 10, success: true });
      recorder.record({ toolName: 'Read', startMs: 10, endMs: 20, success: true });
      recorder.record({ toolName: 'Bash', startMs: 20, endMs: 30, success: false });
      const result = recorder.filterByTool('Bash');
      expect(result.length).toBe(2);
    });
  });

  describe('clear', () => {
    it('removes all entries', () => {
      const recorder = new ToolExecutionTimelineRecorder();
      recorder.record({ toolName: 'X', startMs: 0, endMs: 1, success: true });
      recorder.clear();
      expect(recorder.getEntries()).toHaveLength(0);
    });
  });
});
