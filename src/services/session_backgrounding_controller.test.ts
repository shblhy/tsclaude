import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { SessionBackgroundingController, BackgroundState } from './session_backgrounding_controller.ts'

describe('SessionBackgroundingController', () => {
  it('starts in FOREGROUND state', () => {
    const ctrl = new SessionBackgroundingController()
    assert.equal(ctrl.state(), BackgroundState.FOREGROUND)
  })

  it('transitions to BACKGROUNDING when background() called', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    assert.equal(ctrl.state(), BackgroundState.BACKGROUNDED)
  })

  it('transitions back to FOREGROUND when resume() called', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    ctrl.resume()
    assert.equal(ctrl.state(), BackgroundState.FOREGROUND)
  })

  it('isBackgrounded returns true when backgrounded', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    assert.ok(ctrl.isBackgrounded())
  })

  it('isBackgrounded returns false in foreground', () => {
    const ctrl = new SessionBackgroundingController()
    assert.ok(!ctrl.isBackgrounded())
  })

  it('fires onBackground callback when backgrounded', () => {
    let fired = false
    const ctrl = new SessionBackgroundingController()
    ctrl.onBackground(() => { fired = true })
    ctrl.background()
    assert.ok(fired)
  })

  it('fires onResume callback when resumed', () => {
    let fired = false
    const ctrl = new SessionBackgroundingController()
    ctrl.onResume(() => { fired = true })
    ctrl.background()
    ctrl.resume()
    assert.ok(fired)
  })

  it('backgroundCount tracks total background transitions', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    ctrl.resume()
    ctrl.background()
    assert.equal(ctrl.backgroundCount(), 2)
  })

  it('backgroundDurationMs returns elapsed time since last background', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    const dur = ctrl.backgroundDurationMs()
    assert.ok(dur >= 0)
  })

  it('backgroundDurationMs returns 0 when foreground', () => {
    const ctrl = new SessionBackgroundingController()
    assert.equal(ctrl.backgroundDurationMs(), 0)
  })

  it('calling resume when already foreground is a no-op', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.resume()
    assert.equal(ctrl.state(), BackgroundState.FOREGROUND)
    assert.equal(ctrl.backgroundCount(), 0)
  })

  it('calling background when already backgrounded is a no-op', () => {
    const ctrl = new SessionBackgroundingController()
    ctrl.background()
    ctrl.background()
    assert.equal(ctrl.backgroundCount(), 1)
  })
})
