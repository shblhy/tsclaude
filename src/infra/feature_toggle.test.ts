import { describe, it, expect } from 'vitest';
import { FeatureToggle } from './feature_toggle';

describe('FeatureToggle', () => {
  describe('enable / isEnabled', () => {
    it('disabled feature returns false', () => {
      const ft = new FeatureToggle();
      expect(ft.isEnabled('beta')).toBe(false);
    });

    it('enabled feature returns true', () => {
      const ft = new FeatureToggle();
      ft.enable('beta');
      expect(ft.isEnabled('beta')).toBe(true);
    });

    it('disabled feature after enable returns false', () => {
      const ft = new FeatureToggle();
      ft.enable('beta');
      ft.disable('beta');
      expect(ft.isEnabled('beta')).toBe(false);
    });
  });

  describe('enableForUsers', () => {
    it('returns true for listed user', () => {
      const ft = new FeatureToggle();
      ft.enableForUsers('dark-mode', ['alice', 'bob']);
      expect(ft.isEnabled('dark-mode', 'alice')).toBe(true);
    });

    it('returns false for unlisted user', () => {
      const ft = new FeatureToggle();
      ft.enableForUsers('dark-mode', ['alice']);
      expect(ft.isEnabled('dark-mode', 'charlie')).toBe(false);
    });
  });

  describe('enableForPercentage', () => {
    it('returns consistent result for same userId', () => {
      const ft = new FeatureToggle();
      ft.enableForPercentage('experiment', 50);
      const r1 = ft.isEnabled('experiment', 'userX');
      const r2 = ft.isEnabled('experiment', 'userX');
      expect(r1).toBe(r2);
    });

    it('100% enables for all users', () => {
      const ft = new FeatureToggle();
      ft.enableForPercentage('all', 100);
      expect(ft.isEnabled('all', 'anyone')).toBe(true);
    });
  });

  describe('list', () => {
    it('returns names of all enabled features', () => {
      const ft = new FeatureToggle();
      ft.enable('a');
      ft.enable('b');
      const list = ft.list();
      expect(list).toContain('a');
      expect(list).toContain('b');
    });

    it('does not include disabled features', () => {
      const ft = new FeatureToggle();
      ft.enable('x');
      ft.disable('x');
      expect(ft.list()).not.toContain('x');
    });
  });
});
