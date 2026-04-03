/**
 * Tests for EnvVariableExpander
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnvVariableExpander } from './env_variable_expander.js';

describe('EnvVariableExpander', () => {
  describe('expand', () => {
    it('returns unchanged string when no variables', () => {
      const expander = new EnvVariableExpander({ HOME: '/home/user' });
      assert.equal(expander.expand('hello world'), 'hello world');
    });

    it('expands $VAR syntax', () => {
      const expander = new EnvVariableExpander({ HOME: '/home/user' });
      assert.equal(expander.expand('$HOME/.config'), '/home/user/.config');
    });

    it('expands ${VAR} syntax', () => {
      const expander = new EnvVariableExpander({ HOME: '/home/user' });
      assert.equal(expander.expand('${HOME}/.config'), '/home/user/.config');
    });

    it('expands multiple variables', () => {
      const expander = new EnvVariableExpander({ USER: 'alice', HOST: 'server' });
      assert.equal(expander.expand('$USER@$HOST'), 'alice@server');
    });

    it('leaves unknown variable unchanged', () => {
      const expander = new EnvVariableExpander({});
      assert.equal(expander.expand('$UNKNOWN'), '$UNKNOWN');
    });

    it('leaves unknown ${VAR} unchanged', () => {
      const expander = new EnvVariableExpander({});
      assert.equal(expander.expand('${UNKNOWN}'), '${UNKNOWN}');
    });

    it('expands adjacent variables', () => {
      const expander = new EnvVariableExpander({ A: 'hello', B: 'world' });
      assert.equal(expander.expand('${A}${B}'), 'helloworld');
    });

    it('handles empty string', () => {
      const expander = new EnvVariableExpander({ HOME: '/home' });
      assert.equal(expander.expand(''), '');
    });

    it('handles variable at start of string', () => {
      const expander = new EnvVariableExpander({ PATH: '/usr/bin' });
      assert.equal(expander.expand('$PATH:/local/bin'), '/usr/bin:/local/bin');
    });

    it('ignores escaped dollar sign with backslash', () => {
      const expander = new EnvVariableExpander({ VAR: 'value' });
      assert.equal(expander.expand('\\$VAR'), '\\$VAR');
    });
  });

  describe('expandAll', () => {
    it('returns empty array for empty input', () => {
      const expander = new EnvVariableExpander({ HOME: '/home' });
      assert.deepEqual(expander.expandAll([]), []);
    });

    it('expands all strings in array', () => {
      const expander = new EnvVariableExpander({ HOME: '/home', USER: 'alice' });
      const result = expander.expandAll(['$HOME', '$USER']);
      assert.deepEqual(result, ['/home', 'alice']);
    });
  });

  describe('setVar and getVar', () => {
    it('sets and gets a variable', () => {
      const expander = new EnvVariableExpander({});
      expander.setVar('MY_VAR', 'my_value');
      assert.equal(expander.getVar('MY_VAR'), 'my_value');
    });

    it('returns undefined for unknown variable', () => {
      const expander = new EnvVariableExpander({});
      assert.equal(expander.getVar('UNKNOWN'), undefined);
    });

    it('newly set variable is expanded', () => {
      const expander = new EnvVariableExpander({});
      expander.setVar('PROJ', '/projects/myapp');
      assert.equal(expander.expand('$PROJ/src'), '/projects/myapp/src');
    });

    it('overrides existing variable', () => {
      const expander = new EnvVariableExpander({ HOME: '/home/old' });
      expander.setVar('HOME', '/home/new');
      assert.equal(expander.expand('$HOME'), '/home/new');
    });
  });
});
