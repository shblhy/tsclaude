import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DynamicConfigWatcher } from './dynamic_config_watcher.ts'

describe('DynamicConfigWatcher', () => {
  it('starts with no config values', () => {
    const watcher = new DynamicConfigWatcher()
    assert.equal(watcher.get('key'), undefined)
  })

  it('set stores a config value', () => {
    const watcher = new DynamicConfigWatcher()
    watcher.set('theme', 'dark')
    assert.equal(watcher.get('theme'), 'dark')
  })

  it('get returns default when key not found', () => {
    const watcher = new DynamicConfigWatcher()
    assert.equal(watcher.get('missing', 'default'), 'default')
  })

  it('fires onChange callback when value changes', () => {
    let captured: unknown
    const watcher = new DynamicConfigWatcher()
    watcher.onChange('theme', (val) => { captured = val })
    watcher.set('theme', 'light')
    assert.equal(captured, 'light')
  })

  it('does not fire onChange when value unchanged', () => {
    let count = 0
    const watcher = new DynamicConfigWatcher()
    watcher.set('theme', 'dark')
    watcher.onChange('theme', () => { count++ })
    watcher.set('theme', 'dark')
    assert.equal(count, 0)
  })

  it('fires onChange when value changes from dark to light', () => {
    let count = 0
    const watcher = new DynamicConfigWatcher()
    watcher.set('theme', 'dark')
    watcher.onChange('theme', () => { count++ })
    watcher.set('theme', 'light')
    assert.equal(count, 1)
  })

  it('supports multiple watchers for same key', () => {
    let a = 0, b = 0
    const watcher = new DynamicConfigWatcher()
    watcher.onChange('key', () => { a++ })
    watcher.onChange('key', () => { b++ })
    watcher.set('key', 'val')
    assert.equal(a, 1)
    assert.equal(b, 1)
  })

  it('unwatch removes callback', () => {
    let count = 0
    const watcher = new DynamicConfigWatcher()
    const unsub = watcher.onChange('key', () => { count++ })
    unsub()
    watcher.set('key', 'new')
    assert.equal(count, 0)
  })

  it('all() returns all current config entries', () => {
    const watcher = new DynamicConfigWatcher()
    watcher.set('a', 1)
    watcher.set('b', 2)
    const all = watcher.all()
    assert.equal(all.a, 1)
    assert.equal(all.b, 2)
  })

  it('delete removes a key', () => {
    const watcher = new DynamicConfigWatcher()
    watcher.set('theme', 'dark')
    watcher.delete('theme')
    assert.equal(watcher.get('theme'), undefined)
  })

  it('has returns true when key exists', () => {
    const watcher = new DynamicConfigWatcher()
    watcher.set('key', 'val')
    assert.ok(watcher.has('key'))
  })

  it('has returns false when key missing', () => {
    const watcher = new DynamicConfigWatcher()
    assert.ok(!watcher.has('missing'))
  })
})
