/**
 * TDD: CommandIntentClassifier 测试
 *
 * 覆盖：
 * - classifyCommandIntent 读命令 (ls/cat/grep/find/ps) 返回 READ
 * - classifyCommandIntent 写命令 (rm/mv/cp/mkdir) 返回 WRITE
 * - classifyCommandIntent 网络命令 (curl/wget/npm/pip) 返回 NETWORK
 * - classifyCommandIntent 执行命令 (python/node/npx/bash) 返回 EXECUTE
 * - classifyCommandIntent git 命令返回 GIT
 * - classifyCommandIntent 危险命令 (rm -rf/dd/mkfs) 返回 DANGEROUS
 * - classifyCommandIntent sudo rm -rf 返回 DANGEROUS
 * - classifyCommandIntent 空/未知命令返回 UNKNOWN
 * - CommandIntentClassifier.classify 记录历史并返回意图
 * - history 返回副本（mutation 安全）
 * - intentCounts 统计各意图数量
 * - hasDangerous 无危险命令 false / 有危险命令 true
 * - reset 清空历史
 */
import { describe, it, expect } from 'vitest';
import {
  classifyCommandIntent,
  CommandIntent,
  CommandIntentClassifier,
} from './command_intent_classifier';

describe('classifyCommandIntent READ commands', () => {
  it('ls is READ', () => {
    expect(classifyCommandIntent('ls -la')).toBe(CommandIntent.READ);
  });

  it('cat is READ', () => {
    expect(classifyCommandIntent('cat /etc/hosts')).toBe(CommandIntent.READ);
  });

  it('grep is READ', () => {
    expect(classifyCommandIntent('grep -r pattern src/')).toBe(CommandIntent.READ);
  });

  it('find is READ', () => {
    expect(classifyCommandIntent('find . -name "*.ts"')).toBe(CommandIntent.READ);
  });

  it('ps is READ', () => {
    expect(classifyCommandIntent('ps aux')).toBe(CommandIntent.READ);
  });

  it('pwd is READ', () => {
    expect(classifyCommandIntent('pwd')).toBe(CommandIntent.READ);
  });
});

describe('classifyCommandIntent WRITE commands', () => {
  it('rm is WRITE', () => {
    expect(classifyCommandIntent('rm file.txt')).toBe(CommandIntent.WRITE);
  });

  it('mv is WRITE', () => {
    expect(classifyCommandIntent('mv src dst')).toBe(CommandIntent.WRITE);
  });

  it('cp is WRITE', () => {
    expect(classifyCommandIntent('cp src dst')).toBe(CommandIntent.WRITE);
  });

  it('mkdir is WRITE', () => {
    expect(classifyCommandIntent('mkdir -p /tmp/test')).toBe(CommandIntent.WRITE);
  });
});

describe('classifyCommandIntent NETWORK commands', () => {
  it('curl is NETWORK', () => {
    expect(classifyCommandIntent('curl https://example.com')).toBe(CommandIntent.NETWORK);
  });

  it('wget is NETWORK', () => {
    expect(classifyCommandIntent('wget https://example.com/file.zip')).toBe(CommandIntent.NETWORK);
  });

  it('npm is NETWORK', () => {
    expect(classifyCommandIntent('npm install lodash')).toBe(CommandIntent.NETWORK);
  });

  it('pip is NETWORK', () => {
    expect(classifyCommandIntent('pip install requests')).toBe(CommandIntent.NETWORK);
  });
});

describe('classifyCommandIntent EXECUTE commands', () => {
  it('python is EXECUTE', () => {
    expect(classifyCommandIntent('python script.py')).toBe(CommandIntent.EXECUTE);
  });

  it('node is EXECUTE', () => {
    expect(classifyCommandIntent('node app.js')).toBe(CommandIntent.EXECUTE);
  });

  it('npx is EXECUTE', () => {
    expect(classifyCommandIntent('npx vitest run')).toBe(CommandIntent.EXECUTE);
  });

  it('bash is EXECUTE', () => {
    expect(classifyCommandIntent('bash script.sh')).toBe(CommandIntent.EXECUTE);
  });
});

describe('classifyCommandIntent GIT commands', () => {
  it('git status is GIT', () => {
    expect(classifyCommandIntent('git status')).toBe(CommandIntent.GIT);
  });

  it('git commit is GIT', () => {
    expect(classifyCommandIntent('git commit -m "msg"')).toBe(CommandIntent.GIT);
  });

  it('git push is GIT', () => {
    expect(classifyCommandIntent('git push origin main')).toBe(CommandIntent.GIT);
  });
});

describe('classifyCommandIntent DANGEROUS commands', () => {
  it('rm -rf / is DANGEROUS', () => {
    expect(classifyCommandIntent('rm -rf /')).toBe(CommandIntent.DANGEROUS);
  });

  it('rm -rf /tmp is DANGEROUS', () => {
    expect(classifyCommandIntent('rm -rf /tmp/something')).toBe(CommandIntent.DANGEROUS);
  });

  it('sudo rm -rf / is DANGEROUS', () => {
    expect(classifyCommandIntent('sudo rm -rf /')).toBe(CommandIntent.DANGEROUS);
  });

  it('dd to device is DANGEROUS', () => {
    expect(classifyCommandIntent('dd if=/dev/zero of=/dev/sda')).toBe(CommandIntent.DANGEROUS);
  });

  it('mkfs is DANGEROUS', () => {
    expect(classifyCommandIntent('mkfs -t ext4 /dev/sdb')).toBe(CommandIntent.DANGEROUS);
  });
});

describe('classifyCommandIntent UNKNOWN', () => {
  it('empty string is UNKNOWN', () => {
    expect(classifyCommandIntent('')).toBe(CommandIntent.UNKNOWN);
  });

  it('whitespace only is UNKNOWN', () => {
    expect(classifyCommandIntent('   ')).toBe(CommandIntent.UNKNOWN);
  });

  it('unknown command is UNKNOWN', () => {
    expect(classifyCommandIntent('myweirdcustomcli --flag')).toBe(CommandIntent.UNKNOWN);
  });
});

describe('CommandIntentClassifier instance', () => {
  it('classify records command and returns intent', () => {
    const c = new CommandIntentClassifier();
    const intent = c.classify('ls -la');
    expect(intent).toBe(CommandIntent.READ);
    expect(c.history()).toHaveLength(1);
    expect(c.history()[0].cmd).toBe('ls -la');
  });

  it('history returns snapshot (mutation safe)', () => {
    const c = new CommandIntentClassifier();
    c.classify('ls');
    const h1 = c.history();
    h1.push({ cmd: 'fake', intent: CommandIntent.UNKNOWN, timestamp: 0 });
    expect(c.history()).toHaveLength(1);
  });

  it('intentCounts counts each intent', () => {
    const c = new CommandIntentClassifier();
    c.classify('ls');
    c.classify('cat foo.txt');
    c.classify('git status');
    const counts = c.intentCounts();
    expect(counts[CommandIntent.READ]).toBe(2);
    expect(counts[CommandIntent.GIT]).toBe(1);
  });

  it('hasDangerous returns false when no dangerous commands', () => {
    const c = new CommandIntentClassifier();
    c.classify('ls');
    c.classify('git status');
    expect(c.hasDangerous()).toBe(false);
  });

  it('hasDangerous returns true after dangerous command', () => {
    const c = new CommandIntentClassifier();
    c.classify('ls');
    c.classify('rm -rf /tmp');
    expect(c.hasDangerous()).toBe(true);
  });

  it('reset clears all history', () => {
    const c = new CommandIntentClassifier();
    c.classify('ls');
    c.classify('rm -rf /tmp');
    c.reset();
    expect(c.history()).toHaveLength(0);
    expect(c.hasDangerous()).toBe(false);
  });
});
