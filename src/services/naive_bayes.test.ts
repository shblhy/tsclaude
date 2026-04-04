import { strict as assert } from 'assert';
import { test } from 'node:test';
import { GaussianNaiveBayes, MultinomialNaiveBayes } from './naive_bayes.js';

test('GaussianNaiveBayes: binary classification', () => {
  const gnb = new GaussianNaiveBayes();
  gnb.fit(
    [[1, 2], [1.5, 1.8], [2, 2.5], [8, 8], [9, 7], [8.5, 9]],
    [0, 0, 0, 1, 1, 1]
  );
  assert.strictEqual(gnb.predict([1, 2]), 0);
  assert.strictEqual(gnb.predict([9, 8]), 1);
});

test('GaussianNaiveBayes: predict proba sums to 1', () => {
  const gnb = new GaussianNaiveBayes();
  gnb.fit([[1], [2], [10], [11]], [0, 0, 1, 1]);
  const proba = gnb.predictProba([5]);
  const sum = Object.values(proba).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-9);
});

test('MultinomialNaiveBayes: spam-like classification', () => {
  const mnb = new MultinomialNaiveBayes();
  // vocab size = 3, features are word counts
  mnb.fit(
    [[3, 1, 0], [2, 0, 1], [0, 3, 2], [1, 4, 3]],
    ['spam', 'spam', 'ham', 'ham']
  );
  assert.strictEqual(mnb.predict([5, 0, 0]), 'spam');
  assert.strictEqual(mnb.predict([0, 5, 5]), 'ham');
});

test('MultinomialNaiveBayes: Laplace smoothing prevents zero probability', () => {
  const mnb = new MultinomialNaiveBayes(1.0);
  mnb.fit([[1, 0], [0, 1]], ['a', 'b']);
  // unseen feature combo should still produce valid prediction
  const pred = mnb.predict([0, 0]);
  assert.ok(pred === 'a' || pred === 'b');
});
