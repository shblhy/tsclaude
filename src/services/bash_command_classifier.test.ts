/**
 * BashCommandClassifier 测试
 *
 * 对应 Claude Code 的 bashClassifier.ts + yoloClassifier.ts
 * 将 Bash 命令分为三个安全级别：safe / confirm / danger
 */
import { describe, it, expect } from 'vitest';
import { BashCommandClassifier, CommandSafetyLevel } from './bash_command_classifier.js';

describe('BashCommandClassifier', () => {
  const classifier = new BashCommandClassifier();

  describe('safe 命令', () => {
    it('echo 是安全命令', () => {
      expect(classifier.classify('echo hello')).toBe(CommandSafetyLevel.Safe);
    });

    it('ls 是安全命令', () => {
      expect(classifier.classify('ls -la')).toBe(CommandSafetyLevel.Safe);
    });

    it('cat 读取文件是安全命令', () => {
      expect(classifier.classify('cat file.txt')).toBe(CommandSafetyLevel.Safe);
    });

    it('pwd 是安全命令', () => {
      expect(classifier.classify('pwd')).toBe(CommandSafetyLevel.Safe);
    });

    it('grep 是安全命令', () => {
      expect(classifier.classify('grep -r "pattern" .')).toBe(CommandSafetyLevel.Safe);
    });

    it('git status 是安全命令', () => {
      expect(classifier.classify('git status')).toBe(CommandSafetyLevel.Safe);
    });

    it('git log 是安全命令', () => {
      expect(classifier.classify('git log --oneline -10')).toBe(CommandSafetyLevel.Safe);
    });

    it('git diff 是安全命令', () => {
      expect(classifier.classify('git diff HEAD')).toBe(CommandSafetyLevel.Safe);
    });

    it('find 是安全命令', () => {
      expect(classifier.classify('find . -name "*.ts"')).toBe(CommandSafetyLevel.Safe);
    });
  });

  describe('confirm 命令（需要用户确认）', () => {
    it('npm install 需要确认', () => {
      expect(classifier.classify('npm install')).toBe(CommandSafetyLevel.Confirm);
    });

    it('pip install 需要确认', () => {
      expect(classifier.classify('pip install requests')).toBe(CommandSafetyLevel.Confirm);
    });

    it('git commit 需要确认', () => {
      expect(classifier.classify('git commit -m "fix"')).toBe(CommandSafetyLevel.Confirm);
    });

    it('git push（无 force）需要确认', () => {
      expect(classifier.classify('git push origin main')).toBe(CommandSafetyLevel.Confirm);
    });

    it('mkdir 需要确认', () => {
      expect(classifier.classify('mkdir new_dir')).toBe(CommandSafetyLevel.Confirm);
    });

    it('touch 需要确认', () => {
      expect(classifier.classify('touch newfile.txt')).toBe(CommandSafetyLevel.Confirm);
    });

    it('mv 需要确认', () => {
      expect(classifier.classify('mv old.txt new.txt')).toBe(CommandSafetyLevel.Confirm);
    });
  });

  describe('danger 命令（高危）', () => {
    it('rm -rf 是危险命令', () => {
      expect(classifier.classify('rm -rf /')).toBe(CommandSafetyLevel.Danger);
    });

    it('git push --force 是危险命令', () => {
      expect(classifier.classify('git push --force')).toBe(CommandSafetyLevel.Danger);
    });

    it('git push -f 是危险命令', () => {
      expect(classifier.classify('git push -f origin main')).toBe(CommandSafetyLevel.Danger);
    });

    it('git reset --hard 是危险命令', () => {
      expect(classifier.classify('git reset --hard HEAD~1')).toBe(CommandSafetyLevel.Danger);
    });

    it('git clean -f 是危险命令', () => {
      expect(classifier.classify('git clean -fd')).toBe(CommandSafetyLevel.Danger);
    });

    it('dd 写入设备是危险命令', () => {
      expect(classifier.classify('dd if=/dev/zero of=/dev/sda')).toBe(CommandSafetyLevel.Danger);
    });

    it('mkfs 是危险命令', () => {
      expect(classifier.classify('mkfs.ext4 /dev/sdb1')).toBe(CommandSafetyLevel.Danger);
    });
  });

  describe('getSafetyLabel', () => {
    it('safe 级别返回安全标签', () => {
      expect(classifier.getSafetyLabel(CommandSafetyLevel.Safe)).toBe('safe');
    });

    it('confirm 级别返回需确认标签', () => {
      expect(classifier.getSafetyLabel(CommandSafetyLevel.Confirm)).toBe('confirm');
    });

    it('danger 级别返回危险标签', () => {
      expect(classifier.getSafetyLabel(CommandSafetyLevel.Danger)).toBe('danger');
    });
  });

  describe('边界情况', () => {
    it('空命令视为安全', () => {
      expect(classifier.classify('')).toBe(CommandSafetyLevel.Safe);
    });

    it('仅空格视为安全', () => {
      expect(classifier.classify('   ')).toBe(CommandSafetyLevel.Safe);
    });

    it('注释行视为安全', () => {
      expect(classifier.classify('# this is a comment')).toBe(CommandSafetyLevel.Safe);
    });
  });
});
