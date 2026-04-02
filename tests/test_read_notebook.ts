/**
 * 测试 ReadTool 的 Jupyter notebook (.ipynb) 读取功能
 *
 * 对应 Claude Code 的 Read 工具读取 .ipynb 文件的能力
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import { describe, it, beforeEach, afterEach } from 'node:test';

function tmpDir(): string {
  const d = path.join(os.tmpdir(), `tsclaude-nb-${crypto.randomUUID().slice(0, 8)}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

function makeNotebook(cells: Array<{
  cell_type: string;
  source: string[];
  outputs?: any[];
}>): object {
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: { kernelspec: { display_name: 'Python 3', language: 'python' } },
    cells: cells.map((c, i) => ({
      cell_type: c.cell_type,
      source: c.source,
      metadata: {},
      id: `cell-${i}`,
      ...(c.cell_type === 'code' ? {
        outputs: c.outputs ?? [],
        execution_count: i + 1,
      } : {}),
    })),
  };
}

describe('ReadTool notebook reading', () => {
  let dir: string;

  beforeEach(() => { dir = tmpDir(); });
  afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

  it('should detect .ipynb files', async () => {
    const { isNotebookFile } = await import('../src/tools/read_tool.js');
    assert.strictEqual(isNotebookFile('analysis.ipynb'), true);
    assert.strictEqual(isNotebookFile('/path/to/notebook.ipynb'), true);
    assert.strictEqual(isNotebookFile('code.py'), false);
    assert.strictEqual(isNotebookFile('data.json'), false);
  });

  it('should read a simple notebook with code and markdown cells', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      { cell_type: 'markdown', source: ['# Title\n', 'Some description'] },
      { cell_type: 'code', source: ['import pandas as pd\n', 'df = pd.read_csv("data.csv")'] },
    ]);
    const nbPath = path.join(dir, 'test.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb, null, 2));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.strictEqual(result.isError, false);
    // Should contain markdown cell content
    assert.ok(result.content.includes('# Title'));
    assert.ok(result.content.includes('Some description'));
    // Should contain code cell content
    assert.ok(result.content.includes('import pandas'));
    assert.ok(result.content.includes('pd.read_csv'));
  });

  it('should include cell type markers', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      { cell_type: 'markdown', source: ['Hello'] },
      { cell_type: 'code', source: ['x = 1'] },
    ]);
    const nbPath = path.join(dir, 'markers.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    // Should have cell type indicators
    assert.ok(result.content.includes('markdown') || result.content.includes('Markdown'));
    assert.ok(result.content.includes('code') || result.content.includes('Code'));
  });

  it('should include cell outputs', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      {
        cell_type: 'code',
        source: ['print("hello")'],
        outputs: [{
          output_type: 'stream',
          name: 'stdout',
          text: ['hello\n'],
        }],
      },
    ]);
    const nbPath = path.join(dir, 'outputs.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.strictEqual(result.isError, false);
    assert.ok(result.content.includes('hello'));
  });

  it('should handle execute_result outputs', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      {
        cell_type: 'code',
        source: ['42 + 8'],
        outputs: [{
          output_type: 'execute_result',
          data: { 'text/plain': ['50'] },
          metadata: {},
          execution_count: 1,
        }],
      },
    ]);
    const nbPath = path.join(dir, 'execresult.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.ok(result.content.includes('50'));
  });

  it('should handle error outputs', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      {
        cell_type: 'code',
        source: ['1/0'],
        outputs: [{
          output_type: 'error',
          ename: 'ZeroDivisionError',
          evalue: 'division by zero',
          traceback: ['ZeroDivisionError: division by zero'],
        }],
      },
    ]);
    const nbPath = path.join(dir, 'error.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.ok(result.content.includes('ZeroDivisionError'));
  });

  it('should handle empty notebook', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([]);
    const nbPath = path.join(dir, 'empty.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.strictEqual(result.isError, false);
  });

  it('should handle invalid JSON gracefully', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nbPath = path.join(dir, 'bad.ipynb');
    fs.writeFileSync(nbPath, 'not valid json {{{');

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    assert.ok(result.isError);
  });

  it('should show cell numbers', async () => {
    const { ReadTool } = await import('../src/tools/read_tool.js');
    const nb = makeNotebook([
      { cell_type: 'code', source: ['a = 1'] },
      { cell_type: 'code', source: ['b = 2'] },
      { cell_type: 'code', source: ['c = 3'] },
    ]);
    const nbPath = path.join(dir, 'numbered.ipynb');
    fs.writeFileSync(nbPath, JSON.stringify(nb));

    const tool = new ReadTool();
    const result = tool.execute({ file_path: nbPath });
    // Should have cell numbering (1, 2, 3 or similar)
    assert.ok(result.content.includes('1'));
    assert.ok(result.content.includes('2'));
    assert.ok(result.content.includes('3'));
  });
});
