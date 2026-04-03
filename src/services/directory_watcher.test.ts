import { DirectoryWatcher } from './directory_watcher';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  const tmpDir = path.join(os.tmpdir(), `dw-test-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  try {
    await test('should watch directory for file changes', async () => {
      const watcher = new DirectoryWatcher();
      const events: string[] = [];

      watcher.watch(tmpDir, (event) => {
        events.push(event.type);
      });

      const testFile = path.join(tmpDir, 'test.txt');
      fs.writeFileSync(testFile, 'content');

      await new Promise(r => setTimeout(r, 200));
      assert(events.length > 0, 'Should detect file creation');
      watcher.close();
    });

    await test('should filter by pattern', async () => {
      const watcher = new DirectoryWatcher({ pattern: '*.ts' });
      const events: string[] = [];

      watcher.watch(tmpDir, (event) => {
        events.push(event.filePath);
      });

      fs.writeFileSync(path.join(tmpDir, 'test.ts'), 'ts');
      fs.writeFileSync(path.join(tmpDir, 'test.txt'), 'txt');

      await new Promise(r => setTimeout(r, 200));
      const tsEvents = events.filter(p => p.endsWith('.ts'));
      assert(tsEvents.length > 0, 'Should detect .ts file');
      watcher.close();
    });

    await test('should track watched directories', () => {
      const watcher = new DirectoryWatcher();
      watcher.watch(tmpDir, () => {});
      assert(watcher.isWatching(tmpDir), 'Should be watching');
      watcher.close();
    });

    await test('should stop watching', () => {
      const watcher = new DirectoryWatcher();
      watcher.watch(tmpDir, () => {});
      watcher.unwatch(tmpDir);
      assert(!watcher.isWatching(tmpDir), 'Should not be watching');
      watcher.close();
    });

    console.log('✅ All tests passed');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
