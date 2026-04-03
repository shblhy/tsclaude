import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TelemetryOptInTracker } from './telemetry_opt_in_tracker.js';

describe('TelemetryOptInTracker', () => {
  describe('getStatus', () => {
    it('returns unknown initially', () => {
      const t = new TelemetryOptInTracker();
      assert.equal(t.getStatus(), 'unknown');
    });

    it('returns opted-in after opt in', () => {
      const t = new TelemetryOptInTracker();
      t.optIn();
      assert.equal(t.getStatus(), 'opted-in');
    });

    it('returns opted-out after opt out', () => {
      const t = new TelemetryOptInTracker();
      t.optOut();
      assert.equal(t.getStatus(), 'opted-out');
    });
  });

  describe('isEnabled', () => {
    it('returns false when unknown', () => {
      const t = new TelemetryOptInTracker();
      assert.ok(!t.isEnabled());
    });

    it('returns true when opted in', () => {
      const t = new TelemetryOptInTracker();
      t.optIn();
      assert.ok(t.isEnabled());
    });

    it('returns false when opted out', () => {
      const t = new TelemetryOptInTracker();
      t.optOut();
      assert.ok(!t.isEnabled());
    });
  });

  describe('shouldAskConsent', () => {
    it('returns true when status is unknown', () => {
      const t = new TelemetryOptInTracker();
      assert.ok(t.shouldAskConsent());
    });

    it('returns false when already opted in', () => {
      const t = new TelemetryOptInTracker();
      t.optIn();
      assert.ok(!t.shouldAskConsent());
    });

    it('returns false when already opted out', () => {
      const t = new TelemetryOptInTracker();
      t.optOut();
      assert.ok(!t.shouldAskConsent());
    });
  });

  describe('canChangePreference', () => {
    it('allows changing from opted-in to opted-out', () => {
      const t = new TelemetryOptInTracker();
      t.optIn();
      t.optOut();
      assert.equal(t.getStatus(), 'opted-out');
    });

    it('allows changing from opted-out to opted-in', () => {
      const t = new TelemetryOptInTracker();
      t.optOut();
      t.optIn();
      assert.equal(t.getStatus(), 'opted-in');
    });
  });

  describe('getConsentMessage', () => {
    it('returns non-empty message', () => {
      const t = new TelemetryOptInTracker();
      assert.ok(t.getConsentMessage().length > 0);
    });
  });
});
