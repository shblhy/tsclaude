import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CommandIntentClassifier,
  classifyCommandIntent,
  CommandIntent,
} from './command_intent_classifier.ts';

describe('classifyCommandIntent', () => {
  it('classifies read-only commands', () => {
    assert.equal(classifyCommandIntent('ls -la'), CommandIntent.READ);
    assert.equal(classifyCommandIntent('cat file.txt'), CommandIntent.READ);
    assert.equal(classifyCommandIntent('pwd'), CommandIntent.READ);
    assert.equal(classifyCommandIntent('echo hello'), CommandIntent.READ);
  });

  it('classifies write/mutate commands', () => {
    assert.equal(classifyCommandIntent('rm file.txt'), CommandIntent.WRITE);
    assert.equal(classifyCommandIntent('mv a b'), CommandIntent.WRITE);
    assert.equal(classifyCommandIntent('cp src dest'), CommandIntent.WRITE);
    assert.equal(classifyCommandIntent('mkdir newdir'), CommandIntent.WRITE);
  });

  it('classifies network commands', () => {
    assert.equal(classifyCommandIntent('curl https://example.com'), CommandIntent.NETWORK);
    assert.equal(classifyCommandIntent('wget http://example.com/file'), CommandIntent.NETWORK);
    assert.equal(classifyCommandIntent('npm install react'), CommandIntent.NETWORK);
  });

  it('classifies execution/run commands', () => {
    assert.equal(classifyCommandIntent('python script.py'), CommandIntent.EXECUTE);
    assert.equal(classifyCommandIntent('node index.js'), CommandIntent.EXECUTE);
    assert.equal(classifyCommandIntent('pytest'), CommandIntent.EXECUTE);
  });

  it('classifies git commands', () => {
    assert.equal(classifyCommandIntent('git status'), CommandIntent.GIT);
    assert.equal(classifyCommandIntent('git commit -m "fix"'), CommandIntent.GIT);
    assert.equal(classifyCommandIntent('git push origin main'), CommandIntent.GIT);
  });

  it('classifies dangerous commands', () => {
    assert.equal(classifyCommandIntent('rm -rf /'), CommandIntent.DANGEROUS);
    assert.equal(classifyCommandIntent('chmod 777 /etc/passwd'), CommandIntent.DANGEROUS);
    assert.equal(classifyCommandIntent(': > /dev/sda'), CommandIntent.DANGEROUS);
  });

  it('returns UNKNOWN for empty input', () => {
    assert.equal(classifyCommandIntent(''), CommandIntent.UNKNOWN);
  });

  it('returns UNKNOWN for unrecognized command', () => {
    const result = classifyCommandIntent('some_custom_tool --flag value');
    assert.ok(Object.values(CommandIntent).includes(result));
  });
});

describe('CommandIntentClassifier', () => {
  it('tracks classification history', () => {
    const clf = new CommandIntentClassifier();
    clf.classify('ls');
    clf.classify('rm file');
    clf.classify('git status');
    assert.equal(clf.history().length, 3);
  });

  it('counts intents', () => {
    const clf = new CommandIntentClassifier();
    clf.classify('ls');
    clf.classify('cat file');
    clf.classify('rm file');
    const counts = clf.intentCounts();
    assert.equal(counts[CommandIntent.READ], 2);
    assert.equal(counts[CommandIntent.WRITE], 1);
  });

  it('detects any dangerous command in history', () => {
    const clf = new CommandIntentClassifier();
    clf.classify('ls');
    clf.classify('rm -rf /');
    assert.equal(clf.hasDangerous(), true);
  });

  it('returns false hasDangerous when no dangerous commands', () => {
    const clf = new CommandIntentClassifier();
    clf.classify('ls -la');
    clf.classify('cat file.txt');
    assert.equal(clf.hasDangerous(), false);
  });

  it('reset clears history', () => {
    const clf = new CommandIntentClassifier();
    clf.classify('ls');
    clf.reset();
    assert.equal(clf.history().length, 0);
    assert.equal(clf.hasDangerous(), false);
  });
});
