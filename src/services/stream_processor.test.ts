import { describe, it } from 'node:test';
import assert from 'node:assert';
import { StreamProcessor } from './stream_processor.js';

describe('StreamProcessor', () => {
  it('should process text chunks', async () => {
    const processor = new StreamProcessor();
    const chunks: string[] = [];

    processor.on('text', (text) => chunks.push(text));

    await processor.process({ type: 'text', text: 'Hello' });
    await processor.process({ type: 'text', text: ' world' });

    assert.deepStrictEqual(chunks, ['Hello', ' world']);
  });

  it('should accumulate full text', async () => {
    const processor = new StreamProcessor();

    await processor.process({ type: 'text', text: 'Hello' });
    await processor.process({ type: 'text', text: ' world' });

    assert.strictEqual(processor.getFullText(), 'Hello world');
  });

  it('should emit tool use events', async () => {
    const processor = new StreamProcessor();
    const tools: any[] = [];

    processor.on('tool_use', (tool) => tools.push(tool));

    await processor.process({
      type: 'tool_use',
      name: 'Read',
      input: { file_path: '/test.txt' },
    });

    assert.strictEqual(tools.length, 1);
    assert.strictEqual(tools[0].name, 'Read');
  });

  it('should emit completion event', async () => {
    const processor = new StreamProcessor();
    let completed = false;

    processor.on('complete', () => { completed = true; });

    await processor.process({ type: 'text', text: 'Hello' });
    await processor.complete();

    assert.strictEqual(completed, true);
  });

  it('should handle errors', async () => {
    const processor = new StreamProcessor();
    const errors: Error[] = [];

    processor.on('error', (err) => errors.push(err));

    await processor.process({ type: 'error', error: 'Test error' });

    assert.strictEqual(errors.length, 1);
  });

  it('should reset state', async () => {
    const processor = new StreamProcessor();

    await processor.process({ type: 'text', text: 'Hello' });
    processor.reset();

    assert.strictEqual(processor.getFullText(), '');
  });

  it('should track processing state', async () => {
    const processor = new StreamProcessor();

    assert.strictEqual(processor.isProcessing(), false);

    await processor.process({ type: 'text', text: 'Hello' });

    assert.strictEqual(processor.isProcessing(), false);
  });
});
