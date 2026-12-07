'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../../Project (old)/light traces (ver3)/model');
const { integrate } = require('../../Project (old)/light traces (ver3)/advanced');
const model = require('./mean-flow-weights');
const { predict } = require('./mean-flow');

test('the held-out endpoint benchmark uses disjoint times and matches the published metrics', () => {
  const squaredError = (a, b) => a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0);
  let count = 0;
  let eulerError = 0;
  let learnedError = 0;
  for (const { point, s, times } of model.cases) {
    assert.ok(!model.startTimes.includes(s));
    assert.deepEqual(predict(model, point, s, s), point);
    const initial = M.velocity(point, s);
    for (const t of times) {
      assert.ok(!model.endTimes.includes(t));
      const reference = integrate([point], {
        T0: s, T1: t, nfe: model.referenceNfe, method: 'heun', velocity: M.velocity
      }).paths[0].at(-1);
      eulerError += squaredError(point.map((x, i) => x + (t - s) * initial[i]), reference);
      learnedError += squaredError(predict(model, point, s, t), reference);
      count++;
    }
  }
  assert.equal(count, model.metrics.count);
  assert.ok(Math.abs(Math.sqrt(eulerError / count) - model.metrics.euler) < 1e-8);
  assert.ok(Math.abs(Math.sqrt(learnedError / count) - model.metrics.learned) < 1e-8);
});
